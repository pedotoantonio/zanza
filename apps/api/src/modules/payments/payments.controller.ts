import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  ParseUUIDPipe,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { PaymentsService, WalletBalance } from './payments.service';
import { CurrentUser, Roles } from '../../common/decorators';
import { RoleType, EscrowTransaction } from '@zanza/database';

interface AuthUser {
  sub: string;
  email: string;
  roles: { verticalCode: string; role: string }[];
}

interface CreateEscrowBody {
  dealId: string;
  amountCents: number;
  currency?: string;
}

interface ReleaseEscrowBody {
  toUserId: string;
}

interface RefundEscrowBody {
  reason?: string;
}

@ApiTags('payments')
@ApiBearerAuth()
@Controller('payments')
export class PaymentsController {
  constructor(private readonly paymentsService: PaymentsService) {}

  @Get('wallet')
  @ApiOperation({ summary: 'Get current user wallet balance' })
  async getWalletBalance(@CurrentUser() user: AuthUser): Promise<WalletBalance> {
    return this.paymentsService.getWalletBalance(user.sub);
  }

  @Get('transactions')
  @ApiOperation({ summary: 'Get all transactions for current user' })
  async getUserTransactions(@CurrentUser() user: AuthUser): Promise<EscrowTransaction[]> {
    return this.paymentsService.getUserTransactions(user.sub);
  }

  @Get('deals/:dealId/transactions')
  @ApiOperation({ summary: 'Get transactions for a specific deal' })
  async getDealTransactions(
    @Param('dealId', ParseUUIDPipe) dealId: string,
  ): Promise<EscrowTransaction[]> {
    return this.paymentsService.getDealTransactions(dealId);
  }

  @Post('escrow')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Create escrow deposit for a deal' })
  async createEscrow(
    @Body() body: CreateEscrowBody,
  ): Promise<EscrowTransaction> {
    return this.paymentsService.createEscrow({
      dealId: body.dealId,
      amountCents: body.amountCents,
      currency: body.currency,
    });
  }

  @Post('deals/:dealId/release')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Release escrow after successful outcome' })
  async releaseEscrow(
    @Param('dealId', ParseUUIDPipe) dealId: string,
    @Body() body: ReleaseEscrowBody,
  ): Promise<EscrowTransaction> {
    return this.paymentsService.releaseEscrow({
      dealId,
      toUserId: body.toUserId,
    });
  }

  @Post('deals/:dealId/refund')
  @HttpCode(HttpStatus.OK)
  @Roles(RoleType.ADMIN, RoleType.MODERATOR)
  @ApiOperation({ summary: 'Refund escrow (admin/moderator only)' })
  async refundEscrow(
    @Param('dealId', ParseUUIDPipe) dealId: string,
    @Body() body: RefundEscrowBody,
  ): Promise<EscrowTransaction> {
    return this.paymentsService.refundEscrow({
      dealId,
      reason: body.reason,
    });
  }

  @Get('wallet/:userId')
  @Roles(RoleType.ADMIN)
  @ApiOperation({ summary: 'Get wallet balance for any user (admin only)' })
  async getAnyWalletBalance(
    @Param('userId', ParseUUIDPipe) userId: string,
  ): Promise<WalletBalance> {
    return this.paymentsService.getWalletBalance(userId);
  }
}
