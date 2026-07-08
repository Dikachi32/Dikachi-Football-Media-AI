import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayConnection,
  OnGatewayDisconnect,
  ConnectedSocket,
  MessageBody,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { Logger } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';

interface AuthenticatedSocket extends Socket {
  userId?: string;
  userName?: string;
}

interface NotificationPayload {
  type: string;
  jobType?: string;
  message: string;
  timestamp: string;
  data?: Record<string, unknown>;
}

@WebSocketGateway({
  cors: {
    origin: '*',
    credentials: true,
  },
  namespace: '/',
  transports: ['websocket', 'polling'],
})
export class NotificationsGateway
  implements OnGatewayConnection, OnGatewayDisconnect
{
  @WebSocketServer()
  server: Server;

  private readonly logger = new Logger(NotificationsGateway.name);
  // userId → Set of socket IDs
  private readonly userSockets = new Map<string, Set<string>>();

  constructor(
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  async handleConnection(socket: AuthenticatedSocket): Promise<void> {
    try {
      const token =
        (socket.handshake.auth?.token as string) ||
        (socket.handshake.headers?.authorization?.replace('Bearer ', '') ?? '');

      if (!token) {
        socket.disconnect(true);
        return;
      }

      const payload = await this.jwtService.verifyAsync<{
        sub: string;
        email: string;
      }>(token, {
        secret: this.configService.get<string>('JWT_SECRET'),
      });

      socket.userId = payload.sub;

      if (!this.userSockets.has(payload.sub)) {
        this.userSockets.set(payload.sub, new Set());
      }
      this.userSockets.get(payload.sub)!.add(socket.id);

      socket.join(`user:${payload.sub}`);
      this.logger.log(`Socket connected: user=${payload.sub} socket=${socket.id}`);
    } catch {
      socket.disconnect(true);
    }
  }

  handleDisconnect(socket: AuthenticatedSocket): void {
    if (socket.userId) {
      const sockets = this.userSockets.get(socket.userId);
      if (sockets) {
        sockets.delete(socket.id);
        if (sockets.size === 0) {
          this.userSockets.delete(socket.userId);
        }
      }
    }
    this.logger.log(`Socket disconnected: ${socket.id}`);
  }

  @SubscribeMessage('ping')
  handlePing(@ConnectedSocket() socket: Socket): void {
    socket.emit('pong', { timestamp: new Date().toISOString() });
  }

  @SubscribeMessage('join_match')
  handleJoinMatch(
    @ConnectedSocket() socket: Socket,
    @MessageBody() matchId: number,
  ): void {
    socket.join(`match:${matchId}`);
    this.logger.log(`Socket ${socket.id} joined match:${matchId}`);
  }

  @SubscribeMessage('leave_match')
  handleLeaveMatch(
    @ConnectedSocket() socket: Socket,
    @MessageBody() matchId: number,
  ): void {
    socket.leave(`match:${matchId}`);
  }

  // ── Emit to specific user (all their connections) ────────────────────────

  notifyUser(userId: string, payload: NotificationPayload): void {
    this.server.to(`user:${userId}`).emit('notification', payload);
  }

  // ── Broadcast live match update to all subscribers ───────────────────────

  broadcastMatchUpdate(matchId: number, data: Record<string, unknown>): void {
    this.server.to(`match:${matchId}`).emit('match_update', {
      matchId,
      ...data,
      timestamp: new Date().toISOString(),
    });
  }

  // ── Broadcast to all connected users ─────────────────────────────────────

  broadcast(event: string, payload: Record<string, unknown>): void {
    this.server.emit(event, payload);
  }

  getConnectedUserCount(): number {
    return this.userSockets.size;
  }
}