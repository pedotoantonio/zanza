import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Query,
  ParseUUIDPipe,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { ChatService } from './chat.service';
import { CurrentUser } from '../../common/decorators';

interface AuthUser {
  sub: string;
  email: string;
  roles: { verticalCode: string; role: string }[];
}

interface SendMessageBody {
  content: string;
}

@ApiTags('chat')
@ApiBearerAuth()
@Controller('chat')
export class ChatController {
  constructor(private readonly chatService: ChatService) {}

  @Get('inbox')
  @ApiOperation({ summary: 'Get chat inbox with last messages' })
  async getInbox(@CurrentUser() user: AuthUser) {
    return this.chatService.getInbox(user.sub);
  }

  @Get('unread-count')
  @ApiOperation({ summary: 'Get total unread message count' })
  async getUnreadCount(@CurrentUser() user: AuthUser) {
    const count = await this.chatService.getUnreadCount(user.sub);
    return { count };
  }

  @Get('unread-by-deal')
  @ApiOperation({ summary: 'Get unread count per deal' })
  async getUnreadByDeal(@CurrentUser() user: AuthUser) {
    return this.chatService.getUnreadCountByDeal(user.sub);
  }

  @Get('deals/:dealId/messages')
  @ApiOperation({ summary: 'Get messages for a deal' })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'before', required: false, description: 'Message ID for pagination' })
  async getMessages(
    @CurrentUser() user: AuthUser,
    @Param('dealId', ParseUUIDPipe) dealId: string,
    @Query('limit') limit?: string,
    @Query('before') before?: string,
  ) {
    return this.chatService.getMessages(dealId, user.sub, {
      limit: limit ? parseInt(limit, 10) : undefined,
      before,
    });
  }

  @Post('deals/:dealId/messages')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Send a message in a deal chat' })
  async sendMessage(
    @CurrentUser() user: AuthUser,
    @Param('dealId', ParseUUIDPipe) dealId: string,
    @Body() body: SendMessageBody,
  ) {
    return this.chatService.sendMessage({
      dealId,
      senderUserId: user.sub,
      content: body.content,
    });
  }

  @Post('deals/:dealId/read')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Mark all messages in a deal as read' })
  async markAsRead(
    @CurrentUser() user: AuthUser,
    @Param('dealId', ParseUUIDPipe) dealId: string,
  ) {
    const count = await this.chatService.markAsRead(dealId, user.sub);
    return { markedRead: count };
  }
}
