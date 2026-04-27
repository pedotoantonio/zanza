import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../common/prisma';
import {
  Notification,
  NotificationType,
  NotificationChannel,
  Prisma,
} from '@zanza/database';

export interface CreateNotificationDto {
  userId: string;
  type: NotificationType;
  title: string;
  body?: string;
  payloadJson?: Prisma.InputJsonValue;
  channels?: NotificationChannel[];
}

export interface NotificationFilters {
  type?: NotificationType;
  read?: boolean;
  limit?: number;
  offset?: number;
}

@Injectable()
export class NotificationsService {
  private readonly logger = new Logger(NotificationsService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
  ) {}

  /**
   * Create and optionally deliver a notification
   */
  async create(dto: CreateNotificationDto): Promise<Notification> {
    const channels = dto.channels ?? [NotificationChannel.IN_APP];

    const notification = await this.prisma.notification.create({
      data: {
        userId: dto.userId,
        type: dto.type,
        title: dto.title,
        body: dto.body,
        payloadJson: dto.payloadJson ?? undefined,
        channels,
      },
    });

    this.logger.log(
      `Created notification ${notification.id} for user ${dto.userId}`,
    );

    // Deliver to each channel
    for (const channel of channels) {
      try {
        await this.deliverToChannel(notification, channel);
      } catch (error) {
        this.logger.error(
          `Failed to deliver notification ${notification.id} to ${channel}`,
          error,
        );
      }
    }

    return notification;
  }

  /**
   * Get notifications for a user
   */
  async findByUser(
    userId: string,
    filters: NotificationFilters = {},
  ): Promise<Notification[]> {
    const where: Prisma.NotificationWhereInput = { userId };

    if (filters.type) {
      where.type = filters.type;
    }

    if (filters.read !== undefined) {
      where.readAt = filters.read ? { not: null } : null;
    }

    return this.prisma.notification.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      take: filters.limit ?? 50,
      skip: filters.offset ?? 0,
    });
  }

  /**
   * Mark a notification as read
   */
  async markAsRead(notificationId: string, userId: string): Promise<Notification> {
    return this.prisma.notification.update({
      where: {
        id: notificationId,
        userId,
      },
      data: {
        readAt: new Date(),
      },
    });
  }

  /**
   * Mark all notifications as read for a user
   */
  async markAllAsRead(userId: string): Promise<number> {
    const result = await this.prisma.notification.updateMany({
      where: {
        userId,
        readAt: null,
      },
      data: {
        readAt: new Date(),
      },
    });

    return result.count;
  }

  /**
   * Get unread count for a user
   */
  async getUnreadCount(userId: string): Promise<number> {
    return this.prisma.notification.count({
      where: {
        userId,
        readAt: null,
      },
    });
  }

  /**
   * Delete a notification
   */
  async delete(notificationId: string, userId: string): Promise<void> {
    await this.prisma.notification.delete({
      where: {
        id: notificationId,
        userId,
      },
    });
  }

  /**
   * Send a deal-related notification
   */
  async notifyDealEvent(
    userId: string,
    dealId: string,
    type: NotificationType,
    title: string,
    body?: string,
  ): Promise<Notification> {
    return this.create({
      userId,
      type,
      title,
      body,
      payloadJson: { dealId },
      channels: [NotificationChannel.IN_APP, NotificationChannel.PUSH],
    });
  }

  /**
   * Deliver notification to a specific channel
   */
  private async deliverToChannel(
    notification: Notification,
    channel: NotificationChannel,
  ): Promise<void> {
    const deliveryHandlers: Record<NotificationChannel, () => Promise<void>> = {
      [NotificationChannel.IN_APP]: async () => {
        // In-app notifications are stored in DB, no extra delivery needed
        // WebSocket gateway will broadcast to connected clients
      },
      [NotificationChannel.PUSH]: async () => {
        await this.sendPushNotification(notification);
      },
      [NotificationChannel.EMAIL]: async () => {
        await this.sendEmailNotification(notification);
      },
    };

    const handler = deliveryHandlers[channel];
    if (handler) {
      await handler();
    }

    // Update delivery timestamp
    await this.prisma.notification.update({
      where: { id: notification.id },
      data: { deliveredAt: new Date() },
    });
  }

  /**
   * Send push notification (stub - implement with FCM/APNs)
   */
  private async sendPushNotification(notification: Notification): Promise<void> {
    const provider = this.config.get<string>('PUSH_PROVIDER', 'console');

    if (provider === 'console') {
      this.logger.debug(
        `[PUSH] Would send to user ${notification.userId}: ${notification.title}`,
      );
      return;
    }

    // FCM integration - requires PUSH_PROVIDER=fcm and FCM credentials
    // When implementing: inject FCM service and send notification
    this.logger.warn(
      `[PUSH] FCM not configured - notification ${notification.id} not delivered via push`,
    );
  }

  /**
   * Send email notification (stub - implement with SendGrid/SES)
   */
  private async sendEmailNotification(notification: Notification): Promise<void> {
    const provider = this.config.get<string>('SMTP_HOST', 'localhost');

    if (provider === 'localhost') {
      this.logger.debug(
        `[EMAIL] Would send to user ${notification.userId}: ${notification.title}`,
      );
      return;
    }

    // Email integration - requires SMTP_HOST configured with real SMTP server
    // When implementing: inject EmailService and send notification email
    this.logger.warn(
      `[EMAIL] SMTP not configured for production - notification ${notification.id} not delivered via email`,
    );
  }
}
