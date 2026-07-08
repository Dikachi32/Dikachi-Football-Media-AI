import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { assetsService } from '@services/assets.service';
import type { AssetType } from '@/types';

export function useAssets(params?: { type?: AssetType; page?: number; limit?: number }) {
  return useQuery({
    queryKey: ['assets', params],
    queryFn: () => assetsService.getAll(params),
    staleTime: 1000 * 30,
  });
}

export function useAssetsSummary() {
  return useQuery({
    queryKey: ['assets', 'summary'],
    queryFn: () => assetsService.getSummary(),
    select: (res) => res.data,
    staleTime: 1000 * 60,
  });
}

export function useDeleteAsset() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => assetsService.delete(id),
    onSuccess: () => {
      toast.success('Asset deleted');
      queryClient.invalidateQueries({ queryKey: ['assets'] });
    },
    onError: () => toast.error('Failed to delete asset'),
  });
}

export function useTrackDownload() {
  return useMutation({
    mutationFn: (id: string) => assetsService.trackDownload(id),
  });
}