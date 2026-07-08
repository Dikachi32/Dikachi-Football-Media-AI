import { useEffect, useRef } from 'react';
import { useAuthStore } from '@store/auth.store';
import { useNotificationsStore } from '@store/notifications.store';
import { socketService } from '@services/socket.service';
import toast from 'react-hot-toast';
import {
  CheckCircle2, XCircle, Loader2, Info,
} from 'lucide-react';

interface SocketNotification {
  type: string;
  jobType?: string;
  message: string;
  timestamp: string;
  data?: Record<string, unknown>;
}

export function useNotificationSocket() {
  const { isAuthenticated } = useAuthStore();
  const { addNotification } = useNotificationsStore();
  const connectedRef = useRef(false);

  useEffect(() => {
    if (!isAuthenticated || connectedRef.current) return;

    const socket = socketService.connect();
    connectedRef.current = true;

    socket.on('notification', (payload: SocketNotification) => {
      // Add to notification store
      addNotification({
        type: payload.type as import('@store/notifications.store').NotificationType,
        message: payload.message,
        jobType: payload.jobType,
        timestamp: payload.timestamp,
        data: payload.data,
      });

      // Show toast based on type
      if (payload.type === 'generation_complete') {
        toast.success(payload.message);
      } else if (payload.type === 'generation_failed') {
        toast.error(payload.message);
      } else if (payload.type === 'generation_started') {
        toast.loading(payload.message, { id: payload.jobType });
      }
    });

    return () => {
      socket.off('notification');
    };
  }, [isAuthenticated, addNotification]);
}

export function useMatchSocket(matchId: number | null) {
  useEffect(() => {
    if (!matchId) return;

    socketService.joinMatch(matchId);

    return () => {
      socketService.leaveMatch(matchId);
    };
  }, [matchId]);
}

export function useNotifications() {
  return useNotificationsStore();
}