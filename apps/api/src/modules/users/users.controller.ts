import { Controller, Get, Put, Body, Param, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiParam } from '@nestjs/swagger';
import { CurrentUser, ApiPagination } from '@/common/decorators';
import { JwtAuthGuard } from '@/common/guards';
import type { JwtPayload } from '@zanza/shared';
import { UsersService } from './users.service';
import {
  UpdateProfileDto,
  UpdateIbanDto,
  UserProfileResponse,
  PublicProfileResponse,
  UserReputationResponse,
} from './dto/users.dto';

@ApiTags('Users')
@Controller('users')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get('me')
  @ApiOperation({ summary: 'Get current user profile' })
  @ApiResponse({ status: 200, description: 'User profile', type: UserProfileResponse })
  async getMyProfile(@CurrentUser() user: JwtPayload): Promise<UserProfileResponse> {
    return this.usersService.getProfile(user.sub);
  }

  @Put('me')
  @ApiOperation({ summary: 'Update current user profile' })
  @ApiResponse({ status: 200, description: 'Updated profile', type: UserProfileResponse })
  async updateMyProfile(
    @CurrentUser() user: JwtPayload,
    @Body() dto: UpdateProfileDto,
  ): Promise<UserProfileResponse> {
    return this.usersService.updateProfile(user.sub, dto);
  }

  @Put('me/iban')
  @ApiOperation({ summary: 'Update IBAN for payouts' })
  @ApiResponse({ status: 200, description: 'IBAN updated' })
  async updateIban(@CurrentUser() user: JwtPayload, @Body() dto: UpdateIbanDto) {
    return this.usersService.updateIban(user.sub, dto);
  }

  @Get('me/reputation')
  @ApiOperation({ summary: 'Get current user reputation scores' })
  @ApiResponse({ status: 200, description: 'Reputation scores', type: [UserReputationResponse] })
  async getMyReputation(@CurrentUser() user: JwtPayload): Promise<UserReputationResponse[]> {
    return this.usersService.getReputation(user.sub);
  }

  @Get('me/reviews')
  @ApiOperation({ summary: 'Get reviews received by current user' })
  @ApiPagination()
  @ApiResponse({ status: 200, description: 'Paginated reviews' })
  async getMyReviews(
    @CurrentUser() user: JwtPayload,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ) {
    return this.usersService.getReviews(user.sub, page || 1, limit || 20);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get public profile of a user' })
  @ApiParam({ name: 'id', description: 'User ID' })
  @ApiResponse({ status: 200, description: 'Public profile', type: PublicProfileResponse })
  @ApiResponse({ status: 404, description: 'User not found' })
  async getPublicProfile(@Param('id') id: string): Promise<PublicProfileResponse> {
    return this.usersService.getPublicProfile(id);
  }

  @Get(':id/reputation')
  @ApiOperation({ summary: 'Get reputation scores of a user' })
  @ApiParam({ name: 'id', description: 'User ID' })
  @ApiResponse({ status: 200, description: 'Reputation scores', type: [UserReputationResponse] })
  async getUserReputation(@Param('id') id: string): Promise<UserReputationResponse[]> {
    return this.usersService.getReputation(id);
  }

  @Get(':id/reviews')
  @ApiOperation({ summary: 'Get reviews received by a user' })
  @ApiParam({ name: 'id', description: 'User ID' })
  @ApiPagination()
  @ApiResponse({ status: 200, description: 'Paginated reviews' })
  async getUserReviews(
    @Param('id') id: string,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ) {
    return this.usersService.getReviews(id, page || 1, limit || 20);
  }
}
