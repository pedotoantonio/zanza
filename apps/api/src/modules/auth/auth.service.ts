import {
  Injectable,
  UnauthorizedException,
  ConflictException,
  BadRequestException,
  NotFoundException,
  Logger,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import * as argon2 from 'argon2';
import { prisma } from '@zanza/database';
import { registerSchema, loginSchema, ERROR_CODES } from '@zanza/shared';
import type { JwtPayload, AuthTokens, RoleType } from '@zanza/shared';
import type { RegisterDto, LoginDto, LoginResponse } from './dto/auth.dto';
import { EmailService } from '../email';

interface VerificationTokenPayload {
  sub: string;
  email: string;
  type: 'email_verification' | 'password_reset';
}

interface RequestPasswordResetDto {
  email: string;
}

interface ResetPasswordDto {
  token: string;
  newPassword: string;
}

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private jwtService: JwtService,
    private configService: ConfigService,
    private emailService: EmailService,
  ) {}

  async register(dto: RegisterDto): Promise<LoginResponse> {
    // Validate input
    const validated = registerSchema.parse(dto);

    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email: validated.email },
    });

    if (existingUser) {
      throw new ConflictException({
        code: ERROR_CODES.USER_ALREADY_EXISTS,
        message: 'User with this email already exists',
      });
    }

    // Hash password with Argon2id (OWASP recommended parameters)
    const passwordHash = await argon2.hash(validated.password, {
      type: argon2.argon2id,
      memoryCost: 65536, // 64MB
      timeCost: 3,
      parallelism: 4,
    });

    // Create user
    const user = await prisma.user.create({
      data: {
        email: validated.email,
        passwordHash,
        phone: validated.phone,
        locale: validated.locale || 'it',
        kycLevel: 'NONE',
        status: 'ACTIVE',
      },
      select: {
        id: true,
        email: true,
        phone: true,
        kycLevel: true,
        locale: true,
        status: true,
        createdAt: true,
      },
    });

    this.logger.log(`New user registered: ${user.id}`);

    // Send verification email (non-blocking)
    this.sendVerificationEmail(user.id).catch((err) => {
      this.logger.error(`Failed to send verification email: ${err.message}`);
    });

    // Generate tokens
    const tokens = await this.generateTokens(user.id, user.email, []);

    return {
      user: {
        ...user,
        roles: [],
      },
      tokens,
    };
  }

  async login(dto: LoginDto): Promise<LoginResponse> {
    // Validate input
    const validated = loginSchema.parse(dto);

    // Find user
    const user = await prisma.user.findUnique({
      where: { email: validated.email },
      include: {
        roles: {
          select: {
            verticalCode: true,
            role: true,
          },
        },
      },
    });

    if (!user) {
      throw new UnauthorizedException({
        code: ERROR_CODES.AUTH_INVALID_CREDENTIALS,
        message: 'Invalid email or password',
      });
    }

    // Check user status
    if (user.status === 'SUSPENDED') {
      throw new UnauthorizedException({
        code: ERROR_CODES.AUTH_USER_SUSPENDED,
        message: 'Account is suspended',
      });
    }

    if (user.status === 'DELETED') {
      throw new UnauthorizedException({
        code: ERROR_CODES.AUTH_INVALID_CREDENTIALS,
        message: 'Invalid email or password',
      });
    }

    // Verify password
    const isPasswordValid = await argon2.verify(user.passwordHash, validated.password);

    if (!isPasswordValid) {
      throw new UnauthorizedException({
        code: ERROR_CODES.AUTH_INVALID_CREDENTIALS,
        message: 'Invalid email or password',
      });
    }

    this.logger.log(`User logged in: ${user.id}`);

    // Generate tokens
    const tokens = await this.generateTokens(
      user.id,
      user.email,
      user.roles.map((r) => ({ verticalCode: r.verticalCode, role: r.role as RoleType })),
    );

    return {
      user: {
        id: user.id,
        email: user.email,
        phone: user.phone,
        kycLevel: user.kycLevel,
        locale: user.locale,
        status: user.status,
        createdAt: user.createdAt,
        roles: user.roles.map((r) => ({ verticalCode: r.verticalCode, role: r.role as string })),
      },
      tokens,
    };
  }

  async refreshTokens(refreshToken: string): Promise<AuthTokens> {
    try {
      // Verify refresh token
      const payload = await this.jwtService.verifyAsync<JwtPayload>(refreshToken, {
        secret: this.configService.get<string>('jwt.secret'),
      });

      // Get user with roles
      const user = await prisma.user.findUnique({
        where: { id: payload.sub },
        include: {
          roles: {
            select: {
              verticalCode: true,
              role: true,
            },
          },
        },
      });

      if (!user || user.status !== 'ACTIVE') {
        throw new UnauthorizedException({
          code: ERROR_CODES.AUTH_REFRESH_TOKEN_INVALID,
          message: 'Invalid refresh token',
        });
      }

      // Generate new tokens
      return this.generateTokens(
        user.id,
        user.email,
        user.roles.map((r) => ({ verticalCode: r.verticalCode, role: r.role as RoleType })),
      );
    } catch (error) {
      throw new UnauthorizedException({
        code: ERROR_CODES.AUTH_REFRESH_TOKEN_INVALID,
        message: 'Invalid or expired refresh token',
      });
    }
  }

  async logout(userId: string, sessionId?: string) {
    // In a production system, you would invalidate the token here
    // by adding it to a blacklist in Redis or removing the session from DB
    this.logger.log(`User logged out: ${userId}`);
    return { message: 'Logged out successfully' };
  }

  private async generateTokens(
    userId: string,
    email: string,
    roles: { verticalCode: string; role: RoleType }[],
  ): Promise<AuthTokens> {
    const payload: Omit<JwtPayload, 'iat' | 'exp'> = {
      sub: userId,
      email,
      roles,
    };

    const [accessToken, refreshToken] = await Promise.all([
      this.jwtService.signAsync(payload, {
        expiresIn: this.configService.get<string>('jwt.accessExpiresIn'),
      }),
      this.jwtService.signAsync(payload, {
        expiresIn: this.configService.get<string>('jwt.refreshExpiresIn'),
      }),
    ]);

    return {
      accessToken,
      refreshToken,
      expiresIn: 900, // 15 minutes in seconds
    };
  }

  /**
   * Send email verification
   */
  async sendVerificationEmail(userId: string): Promise<{ message: string }> {
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (user.emailVerifiedAt) {
      throw new BadRequestException('Email already verified');
    }

    // Generate verification token (24h expiry)
    const token = await this.jwtService.signAsync(
      { sub: user.id, email: user.email, type: 'email_verification' } as VerificationTokenPayload,
      { expiresIn: '24h' },
    );

    await this.emailService.sendVerificationEmail(user.email, token);

    this.logger.log(`Verification email sent to ${user.email}`);
    return { message: 'Verification email sent' };
  }

  /**
   * Verify email with token
   */
  async verifyEmail(token: string): Promise<{ message: string }> {
    try {
      const payload = await this.jwtService.verifyAsync<VerificationTokenPayload>(token, {
        secret: this.configService.get<string>('jwt.secret'),
      });

      if (payload.type !== 'email_verification') {
        throw new BadRequestException('Invalid token type');
      }

      const user = await prisma.user.findUnique({
        where: { id: payload.sub },
      });

      if (!user) {
        throw new NotFoundException('User not found');
      }

      if (user.emailVerifiedAt) {
        return { message: 'Email already verified' };
      }

      // Update user
      await prisma.user.update({
        where: { id: payload.sub },
        data: { emailVerifiedAt: new Date() },
      });

      // Send welcome email
      await this.emailService.sendWelcomeEmail(user.email);

      this.logger.log(`Email verified for user ${payload.sub}`);
      return { message: 'Email verified successfully' };
    } catch (error) {
      if (error instanceof BadRequestException || error instanceof NotFoundException) {
        throw error;
      }
      throw new BadRequestException('Invalid or expired verification token');
    }
  }

  /**
   * Request password reset
   */
  async requestPasswordReset(dto: RequestPasswordResetDto): Promise<{ message: string }> {
    const user = await prisma.user.findUnique({
      where: { email: dto.email },
    });

    // Always return success to prevent email enumeration
    if (!user) {
      this.logger.log(`Password reset requested for non-existent email: ${dto.email}`);
      return { message: 'If the email exists, a reset link has been sent' };
    }

    if (user.status !== 'ACTIVE') {
      this.logger.log(`Password reset requested for inactive user: ${user.id}`);
      return { message: 'If the email exists, a reset link has been sent' };
    }

    // Generate reset token (1h expiry)
    const token = await this.jwtService.signAsync(
      { sub: user.id, email: user.email, type: 'password_reset' } as VerificationTokenPayload,
      { expiresIn: '1h' },
    );

    await this.emailService.sendPasswordResetEmail(user.email, token);

    this.logger.log(`Password reset email sent to ${user.email}`);
    return { message: 'If the email exists, a reset link has been sent' };
  }

  /**
   * Reset password with token
   */
  async resetPassword(dto: ResetPasswordDto): Promise<{ message: string }> {
    try {
      const payload = await this.jwtService.verifyAsync<VerificationTokenPayload>(dto.token, {
        secret: this.configService.get<string>('jwt.secret'),
      });

      if (payload.type !== 'password_reset') {
        throw new BadRequestException('Invalid token type');
      }

      const user = await prisma.user.findUnique({
        where: { id: payload.sub },
      });

      if (!user) {
        throw new NotFoundException('User not found');
      }

      // Validate new password length
      if (dto.newPassword.length < 8) {
        throw new BadRequestException('Password must be at least 8 characters');
      }

      // Hash new password
      const passwordHash = await argon2.hash(dto.newPassword, {
        type: argon2.argon2id,
        memoryCost: 65536,
        timeCost: 3,
        parallelism: 4,
      });

      // Update user password
      await prisma.user.update({
        where: { id: payload.sub },
        data: { passwordHash },
      });

      this.logger.log(`Password reset for user ${payload.sub}`);
      return { message: 'Password reset successfully' };
    } catch (error) {
      if (error instanceof BadRequestException || error instanceof NotFoundException) {
        throw error;
      }
      throw new BadRequestException('Invalid or expired reset token');
    }
  }

  /**
   * Change password (for authenticated users)
   */
  async changePassword(
    userId: string,
    currentPassword: string,
    newPassword: string,
  ): Promise<{ message: string }> {
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Verify current password
    const isPasswordValid = await argon2.verify(user.passwordHash, currentPassword);
    if (!isPasswordValid) {
      throw new BadRequestException('Current password is incorrect');
    }

    // Validate new password
    if (newPassword.length < 8) {
      throw new BadRequestException('Password must be at least 8 characters');
    }

    // Hash new password
    const passwordHash = await argon2.hash(newPassword, {
      type: argon2.argon2id,
      memoryCost: 65536,
      timeCost: 3,
      parallelism: 4,
    });

    await prisma.user.update({
      where: { id: userId },
      data: { passwordHash },
    });

    this.logger.log(`Password changed for user ${userId}`);
    return { message: 'Password changed successfully' };
  }
}
