import { io, Socket } from 'socket.io-client';
import { useAuthStore } from '@store/auth.store';

const WS_URL = import.meta.env.VITE_API_BASE_URL?.replace('/api', '') || 'http://localhost:4000';

class SocketService {
  private socket: Socket | null = null;

  connect(): Socket {
    if (this.socket?.connected) return this.socket;

    const tokens = useAuthStore.getState().tokens;

    this.socket = io(WS_URL, {
      auth: { token: tokens?.accessToken },
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 2000,
    });

    this.socket.on('connect', () => {
      console.log('[Socket] Connected:', this.socket?.id);
    });

    this.socket.on('disconnect', (reason) => {
      console.log('[Socket] Disconnected:', reason);
    });

    this.socket.on('connect_error', (err) => {
      console.warn('[Socket] Connection error:', err.message);
    });

    return this.socket;
  }

  disconnect(): void {
    this.socket?.disconnect();
    this.socket = null;
  }

  getSocket(): Socket | null {
    return this.socket;
  }

  joinMatch(matchId: number): void {
    this.socket?.emit('join_match', matchId);
  }

  leaveMatch(matchId: number): void {
    this.socket?.emit('leave_match', matchId);
  }
}

export const socketService = new SocketService();