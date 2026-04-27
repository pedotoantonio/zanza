import { Injectable, Logger, ForbiddenException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../common/prisma';
import { ChatMessage, DealStatus, Prisma } from '@zanza/database';

export interface SendMessageDto {
  dealId: string;
  senderUserId: string;
  content: string;
}

export interface ChatMessageResponse {
  id: string;
  dealId: string;
  senderUserId: string;
  content: string;
  sentAt: Date;
  readAt: Date | null;
}

@Injectable()
export class ChatService {
  private readonly logger = new Logger(ChatService.name);

  constructor(private readonly prisma: PrismaService) {}

  /**
   * Send a message in a deal chat
   */
  async sendMessage(dto: SendMessageDto): Promise<ChatMessage> {
    // Verify user is part of the deal
    const deal = await this.prisma.deal.findUnique({
      where: { id: dto.dealId },
      select: {
        id: true,
        scoutUserId: true,
        skilledUserId: true,
        status: true,
      },
    });

    if (!deal) {
      throw new NotFoundException('Deal not found');
    }

    // Check if user is participant
    const isParticipant =
      deal.scoutUserId === dto.senderUserId ||
      deal.skilledUserId === dto.senderUserId;

    if (!isParticipant) {
      throw new ForbiddenException('You are not a participant in this deal');
    }

    // Check if deal allows messaging (not completed/cancelled)
    const inactiveStatuses: DealStatus[] = [
      DealStatus.COMPLETED,
      DealStatus.REJECTED,
      DealStatus.EXPIRED,
      DealStatus.REFUNDED,
    ];

    if (inactiveStatuses.includes(deal.status)) {
      throw new ForbiddenException('Cannot send messages in an inactive deal');
    }

    // Create message
    const message = await this.prisma.chatMessage.create({
      data: {
        dealId: dto.dealId,
        senderUserId: dto.senderUserId,
        content: dto.content,
      },
    });

    this.logger.log(`Message ${message.id} sent in deal ${dto.dealId}`);
    return message;
  }

  /**
   * Get messages for a deal
   */
  async getMessages(
    dealId: string,
    userId: string,
    options: { limit?: number; before?: string } = {},
  ): Promise<ChatMessage[]> {
    // Verify access
    const deal = await this.prisma.deal.findUnique({
      where: { id: dealId },
      select: { scoutUserId: true, skilledUserId: true },
    });

    if (!deal) {
      throw new NotFoundException('Deal not found');
    }

    const isParticipant =
      deal.scoutUserId === userId || deal.skilledUserId === userId;

    if (!isParticipant) {
      throw new ForbiddenException('You are not a participant in this deal');
    }

    const where: Prisma.ChatMessageWhereInput = { dealId };

    if (options.before) {
      const beforeMessage = await this.prisma.chatMessage.findUnique({
        where: { id: options.before },
        select: { sentAt: true },
      });

      if (beforeMessage) {
        where.sentAt = { lt: beforeMessage.sentAt };
      }
    }

    return this.prisma.chatMessage.findMany({
      where,
      orderBy: { sentAt: 'desc' },
      take: options.limit ?? 50,
    });
  }

  /**
   * Mark messages as read
   */
  async markAsRead(dealId: string, userId: string): Promise<number> {
    // Verify access
    const deal = await this.prisma.deal.findUnique({
      where: { id: dealId },
      select: { scoutUserId: true, skilledUserId: true },
    });

    if (!deal) {
      throw new NotFoundException('Deal not found');
    }

    const isParticipant =
      deal.scoutUserId === userId || deal.skilledUserId === userId;

    if (!isParticipant) {
      throw new ForbiddenException('You are not a participant in this deal');
    }

    // Mark all unread messages from the other user as read
    const result = await this.prisma.chatMessage.updateMany({
      where: {
        dealId,
        senderUserId: { not: userId },
        readAt: null,
      },
      data: {
        readAt: new Date(),
      },
    });

    return result.count;
  }

  /**
   * Get unread message count for a user across all deals
   */
  async getUnreadCount(userId: string): Promise<number> {
    // Get all deals where user is a participant
    const deals = await this.prisma.deal.findMany({
      where: {
        OR: [{ scoutUserId: userId }, { skilledUserId: userId }],
      },
      select: { id: true },
    });

    const dealIds = deals.map((d) => d.id);

    // Count unread messages not sent by this user
    return this.prisma.chatMessage.count({
      where: {
        dealId: { in: dealIds },
        senderUserId: { not: userId },
        readAt: null,
      },
    });
  }

  /**
   * Get unread count per deal
   */
  async getUnreadCountByDeal(
    userId: string,
  ): Promise<{ dealId: string; count: number }[]> {
    const deals = await this.prisma.deal.findMany({
      where: {
        OR: [{ scoutUserId: userId }, { skilledUserId: userId }],
      },
      select: { id: true },
    });

    const results: { dealId: string; count: number }[] = [];

    for (const deal of deals) {
      const count = await this.prisma.chatMessage.count({
        where: {
          dealId: deal.id,
          senderUserId: { not: userId },
          readAt: null,
        },
      });

      if (count > 0) {
        results.push({ dealId: deal.id, count });
      }
    }

    return results;
  }

  /**
   * Get last message for each deal (for inbox preview)
   */
  async getInbox(
    userId: string,
  ): Promise<{ dealId: string; lastMessage: ChatMessage; unreadCount: number }[]> {
    const deals = await this.prisma.deal.findMany({
      where: {
        OR: [{ scoutUserId: userId }, { skilledUserId: userId }],
        status: {
          notIn: [DealStatus.REJECTED, DealStatus.EXPIRED],
        },
      },
      select: { id: true },
    });

    const inbox: { dealId: string; lastMessage: ChatMessage; unreadCount: number }[] = [];

    for (const deal of deals) {
      const lastMessage = await this.prisma.chatMessage.findFirst({
        where: { dealId: deal.id },
        orderBy: { sentAt: 'desc' },
      });

      if (lastMessage) {
        const unreadCount = await this.prisma.chatMessage.count({
          where: {
            dealId: deal.id,
            senderUserId: { not: userId },
            readAt: null,
          },
        });

        inbox.push({ dealId: deal.id, lastMessage, unreadCount });
      }
    }

    // Sort by last message time
    inbox.sort((a, b) => b.lastMessage.sentAt.getTime() - a.lastMessage.sentAt.getTime());

    return inbox;
  }
}
