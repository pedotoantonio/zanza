import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayInit,
  OnGatewayConnection,
  OnGatewayDisconnect,
  ConnectedSocket,
  MessageBody,
} from '@nestjs/websockets';
import { Logger, UseFilters, UsePipes, ValidationPipe } from '@nestjs/common';
import { Server, Socket } from 'socket.io';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { ChatService } from './chat.service';
import { ChatMessage } from '@zanza/database';

interface AuthenticatedSocket extends Socket {
  userId?: string;
}

interface SendMessagePayload {
  dealId: string;
  content: string;
}

interface JoinRoomPayload {
  dealId: string;
}

interface TypingPayload {
  dealId: string;
  isTyping: boolean;
}

@WebSocketGateway({
  namespace: '/chat',
  cors: {
    origin: '*',
    credentials: true,
  },
})
export class ChatGateway
  implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect
{
  @WebSocketServer()
  server!: Server;

  private readonly logger = new Logger(ChatGateway.name);
  private readonly userSockets = new Map<string, Set<string>>();

  constructor(
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    private readonly chatService: ChatService,
  ) {}

  afterInit() {
    this.logger.log('Chat WebSocket Gateway initialized');
  }

  async handleConnection(client: AuthenticatedSocket) {
    try {
      const token = this.extractToken(client);
      if (!token) {
        this.logger.warn(`Client ${client.id} connected without token`);
        client.disconnect();
        return;
      }

      const payload = await this.jwtService.verifyAsync(token, {
        secret: this.configService.get<string>('JWT_SECRET'),
      });

      const userId = payload.sub;
      client.userId = userId;

      // Track user's socket connections
      if (!this.userSockets.has(userId)) {
        this.userSockets.set(userId, new Set());
      }
      this.userSockets.get(userId)!.add(client.id);

      // Join user's personal room
      client.join(`user:${userId}`);

      this.logger.log(`Client ${client.id} connected for user ${userId}`);

      // Send unread counts on connect
      const unreadByDeal = await this.chatService.getUnreadCountByDeal(userId);
      client.emit('unread-counts', unreadByDeal);
    } catch (error) {
      this.logger.error(`Connection error for ${client.id}`, error);
      client.disconnect();
    }
  }

  handleDisconnect(client: AuthenticatedSocket) {
    const userId = client.userId;
    if (userId) {
      const sockets = this.userSockets.get(userId);
      if (sockets) {
        sockets.delete(client.id);
        if (sockets.size === 0) {
          this.userSockets.delete(userId);
        }
      }
    }
    this.logger.log(`Client ${client.id} disconnected`);
  }

  @SubscribeMessage('join-room')
  async handleJoinRoom(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() data: JoinRoomPayload,
  ) {
    const userId = client.userId;
    if (!userId) {
      return { success: false, error: 'Not authenticated' };
    }

    try {
      // Verify user has access to deal (will throw if not)
      await this.chatService.getMessages(data.dealId, userId, { limit: 1 });

      // Join deal room
      client.join(`deal:${data.dealId}`);
      this.logger.debug(`User ${userId} joined deal room ${data.dealId}`);

      // Mark messages as read
      await this.chatService.markAsRead(data.dealId, userId);

      return { success: true };
    } catch (error) {
      this.logger.error(`Failed to join room ${data.dealId}`, error);
      return { success: false, error: 'Access denied' };
    }
  }

  @SubscribeMessage('leave-room')
  handleLeaveRoom(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() data: JoinRoomPayload,
  ) {
    const userId = client.userId;
    if (!userId) return;

    client.leave(`deal:${data.dealId}`);
    this.logger.debug(`User ${userId} left deal room ${data.dealId}`);
    return { success: true };
  }

  @SubscribeMessage('send-message')
  async handleSendMessage(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() data: SendMessagePayload,
  ) {
    const userId = client.userId;
    if (!userId) {
      return { success: false, error: 'Not authenticated' };
    }

    try {
      const message = await this.chatService.sendMessage({
        dealId: data.dealId,
        senderUserId: userId,
        content: data.content,
      });

      // Broadcast to all in deal room
      this.server.to(`deal:${data.dealId}`).emit('new-message', {
        id: message.id,
        dealId: message.dealId,
        senderUserId: message.senderUserId,
        content: message.content,
        sentAt: message.sentAt,
      });

      // Update unread counts for other participants
      this.broadcastUnreadUpdate(data.dealId, userId);

      return { success: true, message };
    } catch (error) {
      this.logger.error(`Failed to send message`, error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to send message',
      };
    }
  }

  @SubscribeMessage('typing')
  handleTyping(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() data: TypingPayload,
  ) {
    const userId = client.userId;
    if (!userId) return;

    // Broadcast typing status to others in the room
    client.to(`deal:${data.dealId}`).emit('user-typing', {
      userId,
      dealId: data.dealId,
      isTyping: data.isTyping,
    });
  }

  @SubscribeMessage('mark-read')
  async handleMarkRead(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() data: JoinRoomPayload,
  ) {
    const userId = client.userId;
    if (!userId) {
      return { success: false, error: 'Not authenticated' };
    }

    try {
      const count = await this.chatService.markAsRead(data.dealId, userId);
      return { success: true, markedRead: count };
    } catch (error) {
      return { success: false, error: 'Failed to mark as read' };
    }
  }

  /**
   * Send a message notification to a specific user
   */
  sendMessageNotification(userId: string, message: ChatMessage) {
    this.server.to(`user:${userId}`).emit('message-notification', {
      dealId: message.dealId,
      preview: message.content.substring(0, 50),
      sentAt: message.sentAt,
    });
  }

  /**
   * Broadcast unread count update
   */
  private async broadcastUnreadUpdate(dealId: string, excludeUserId: string) {
    // This would be called to notify participants about new unread messages
    // Implementation depends on how you want to handle cross-user notifications
  }

  private extractToken(client: Socket): string | null {
    const authHeader = client.handshake.headers.authorization;
    if (authHeader?.startsWith('Bearer ')) {
      return authHeader.substring(7);
    }

    const token = client.handshake.query.token;
    if (typeof token === 'string') {
      return token;
    }

    const auth = client.handshake.auth;
    if (auth?.token) {
      return auth.token;
    }

    return null;
  }
}
