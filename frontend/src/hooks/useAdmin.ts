import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { adminService } from '@services/admin.service';

export function useAdminOverview() {
  return useQuery({
    queryKey: ['admin', 'overview'],
    queryFn: () => adminService.getOverview(),
    select: (res) => res.data,
    staleTime: 1000 * 60,
  });
}

export function useAdminUsers(params?: { page?: number; limit?: number; search?: string }) {
  return useQuery({
    queryKey: ['admin', 'users', params],
    queryFn: () => adminService.listUsers(params),
    staleTime: 1000 * 30,
  });
}

export function useAdminAssets(limit = 50) {
  return useQuery({
    queryKey: ['admin', 'assets', limit],
    queryFn: () => adminService.listAssets(limit),
    select: (res) => res.data,
    staleTime: 1000 * 30,
  });
}

export function useUpdateUserAdmin() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: { role?: string; plan?: string; credits?: number; isActive?: boolean } }) =>
      adminService.updateUser(id, data),
    onSuccess: () => {
      toast.success('User updated');
      queryClient.invalidateQueries({ queryKey: ['admin', 'users'] });
    },
    onError: (err: { message: string }) => toast.error(err.message || 'Update failed'),
  });
}

export function useToggleUserStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, active }: { id: string; active: boolean }) =>
      active ? adminService.reactivateUser(id) : adminService.deactivateUser(id),
    onSuccess: () => {
      toast.success('User status updated');
      queryClient.invalidateQueries({ queryKey: ['admin', 'users'] });
    },
    onError: () => toast.error('Failed to update status'),
  });
}

export function useDeleteAssetAdmin() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => adminService.deleteAsset(id),
    onSuccess: () => {
      toast.success('Asset removed');
      queryClient.invalidateQueries({ queryKey: ['admin', 'assets'] });
    },
    onError: () => toast.error('Failed to remove asset'),
  });
}