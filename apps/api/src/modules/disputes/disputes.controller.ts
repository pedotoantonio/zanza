import {
  Controller,
  Get,
  Post,
  Patch,
  Body,
  Param,
  Query,
  ParseUUIDPipe,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { DisputesService } from './disputes.service';
import { CurrentUser, Roles } from '../../common/decorators';
import {
  RoleType,
  Dispute,
  DisputeEvidence,
  DisputeStatus,
  DisputeCategory,
  DisputeDecision,
} from '@zanza/database';

interface AuthUser {
  sub: string;
  email: string;
  roles: { verticalCode: string; role: string }[];
}

interface OpenDisputeBody {
  dealId: string;
  category: DisputeCategory;
  reasonText: string;
}

interface AddEvidenceBody {
  fileRef: string;
  fileName: string;
  mimeType: string;
  fileSizeBytes: number;
  description?: string;
}

interface ResolveDisputeBody {
  decision: DisputeDecision;
  decisionText: string;
  payoutPercent?: { scout: number; skilled: number };
}

@ApiTags('disputes')
@ApiBearerAuth()
@Controller('disputes')
export class DisputesController {
  constructor(private readonly disputesService: DisputesService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Open a dispute for a deal' })
  async openDispute(
    @CurrentUser() user: AuthUser,
    @Body() body: OpenDisputeBody,
  ): Promise<Dispute> {
    return this.disputesService.openDispute({
      dealId: body.dealId,
      openerUserId: user.sub,
      category: body.category,
      reasonText: body.reasonText,
    });
  }

  @Get('my')
  @ApiOperation({ summary: 'Get disputes opened by current user' })
  async getMyDisputes(@CurrentUser() user: AuthUser): Promise<Dispute[]> {
    return this.disputesService.findByUser(user.sub);
  }

  @Get('moderation')
  @Roles(RoleType.MODERATOR, RoleType.ADMIN)
  @ApiOperation({ summary: 'Get disputes for moderation' })
  @ApiQuery({ name: 'status', required: false, enum: DisputeStatus })
  async getForModeration(
    @Query('status') status?: DisputeStatus,
  ): Promise<Dispute[]> {
    return this.disputesService.findForModeration(status);
  }

  @Get('assigned')
  @Roles(RoleType.MODERATOR, RoleType.ADMIN)
  @ApiOperation({ summary: 'Get disputes assigned to current moderator' })
  async getAssignedDisputes(@CurrentUser() user: AuthUser): Promise<Dispute[]> {
    return this.disputesService.findByModerator(user.sub);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get dispute by ID' })
  async getDispute(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<Dispute | null> {
    return this.disputesService.findById(id);
  }

  @Post(':id/assign')
  @Roles(RoleType.MODERATOR, RoleType.ADMIN)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Assign moderator to dispute' })
  async assignModerator(
    @CurrentUser() user: AuthUser,
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<Dispute> {
    return this.disputesService.assignModerator(id, user.sub);
  }

  @Post(':id/investigate')
  @Roles(RoleType.MODERATOR, RoleType.ADMIN)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Start investigation' })
  async startInvestigation(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<Dispute> {
    return this.disputesService.startInvestigation(id);
  }

  @Post(':id/evidence')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Add evidence to dispute' })
  async addEvidence(
    @CurrentUser() user: AuthUser,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() body: AddEvidenceBody,
  ): Promise<DisputeEvidence> {
    return this.disputesService.addEvidence({
      disputeId: id,
      userId: user.sub,
      fileRef: body.fileRef,
      fileName: body.fileName,
      mimeType: body.mimeType,
      fileSizeBytes: body.fileSizeBytes,
      description: body.description,
    });
  }

  @Post(':id/resolve')
  @Roles(RoleType.MODERATOR, RoleType.ADMIN)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Resolve dispute' })
  async resolveDispute(
    @CurrentUser() user: AuthUser,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() body: ResolveDisputeBody,
  ): Promise<Dispute> {
    return this.disputesService.resolveDispute({
      disputeId: id,
      moderatorUserId: user.sub,
      decision: body.decision,
      decisionText: body.decisionText,
      payoutPercent: body.payoutPercent,
    });
  }

  @Post(':id/escalate')
  @Roles(RoleType.MODERATOR, RoleType.ADMIN)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Escalate dispute' })
  async escalateDispute(
    @Param('id', ParseUUIDPipe) id: string,
    @Body('reason') reason: string,
  ): Promise<Dispute> {
    return this.disputesService.escalateDispute(id, reason);
  }
}
