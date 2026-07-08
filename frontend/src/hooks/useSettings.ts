import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { settingsService } from '@services/settings.service';
import { useAuthStore } from '@store/auth.store';

export function useUpdateProfile() {
  const { updateUser } = useAuthStore();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: { name?: string; avatar?: string }) =>
      settingsService.updateProfile(data),
    onSuccess: (res) => {
      updateUser(res.data);
      toast.success('Profile updated');
      queryClient.invalidateQueries({ queryKey: ['auth', 'profile'] });
    },
    onError: (err: { message: string }) => {
      toast.error(err.message || 'Failed to update profile');
    },
  });
}

export function useChangePassword() {
  return useMutation({
    mutationFn: (data: { currentPassword: string; newPassword: string }) =>
      settingsService.changePassword(data),
    onSuccess: () => {
      toast.success('Password changed successfully');
    },
    onError: (err: { message: string }) => {
      toast.error(err.message || 'Failed to change password');
    },
  });
}