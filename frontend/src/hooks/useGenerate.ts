import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { generateService, type ScriptType, type PosterTemplate } from '@services/generate.service';
import { useAuthStore } from '@store/auth.store';
import { CREDIT_COSTS, ROUTES } from '@utils/constants';

function useDeductCredits() {
  const { user, updateCredits } = useAuthStore();
  return (cost: number) => {
    if (user) updateCredits(Math.max(0, user.credits - cost));
  };
}

export function useGenerateScript() {
  const queryClient = useQueryClient();
  const deduct = useDeductCredits();

  return useMutation({
    mutationFn: generateService.script,
    onMutate: () => {
      toast.loading('Writing your football script...', { id: 'gen-script' });
    },
    onSuccess: (res) => {
      toast.success('Script generated!', { id: 'gen-script' });
      deduct(CREDIT_COSTS.script);
      queryClient.invalidateQueries({ queryKey: ['assets'] });
    },
    onError: (err: { message: string }) => {
      toast.error(err.message || 'Script generation failed', { id: 'gen-script' });
    },
  });
}

export function useGeneratePoster() {
  const queryClient = useQueryClient();
  const deduct = useDeductCredits();

  return useMutation({
    mutationFn: generateService.poster,
    onMutate: () => {
      toast.loading('Generating your football graphic...', { id: 'gen-poster' });
    },
    onSuccess: () => {
      toast.success('Poster generated!', { id: 'gen-poster' });
      deduct(CREDIT_COSTS.poster);
      queryClient.invalidateQueries({ queryKey: ['assets'] });
    },
    onError: (err: { message: string }) => {
      toast.error(err.message || 'Poster generation failed', { id: 'gen-poster' });
    },
  });
}

export function useGenerateVoice() {
  const queryClient = useQueryClient();
  const deduct = useDeductCredits();

  return useMutation({
    mutationFn: generateService.voice,
    onMutate: () => {
      toast.loading('Generating voiceover...', { id: 'gen-voice' });
    },
    onSuccess: () => {
      toast.success('Voiceover ready!', { id: 'gen-voice' });
      deduct(CREDIT_COSTS.voiceover);
      queryClient.invalidateQueries({ queryKey: ['assets'] });
    },
    onError: (err: { message: string }) => {
      toast.error(err.message || 'Voiceover generation failed', { id: 'gen-voice' });
    },
  });
}

export function useGenerateAnalysis() {
  const queryClient = useQueryClient();
  const deduct = useDeductCredits();

  return useMutation({
    mutationFn: generateService.analysis,
    onMutate: () => {
      toast.loading('Running match analysis...', { id: 'gen-analysis' });
    },
    onSuccess: () => {
      toast.success('Analysis complete!', { id: 'gen-analysis' });
      deduct(CREDIT_COSTS.analysis);
      queryClient.invalidateQueries({ queryKey: ['assets'] });
    },
    onError: (err: { message: string }) => {
      toast.error(err.message || 'Analysis failed', { id: 'gen-analysis' });
    },
  });
}

export function useGenerateMediaPack() {
  const queryClient = useQueryClient();
  const deduct = useDeductCredits();

  return useMutation({
    mutationFn: generateService.mediaPack,
    onMutate: () => {
      toast.loading('Building your full media pack... This may take a moment.', {
        id: 'gen-pack',
        duration: 60000,
      });
    },
    onSuccess: (res) => {
      const errors = res.data?.errors ?? [];
      if (errors.length > 0) {
        toast.success(`Media pack ready (${errors.length} item(s) failed)`, { id: 'gen-pack' });
      } else {
        toast.success('Full media pack generated!', { id: 'gen-pack' });
      }
      deduct(CREDIT_COSTS.media_pack);
      queryClient.invalidateQueries({ queryKey: ['assets'] });
    },
    onError: (err: { message: string }) => {
      toast.error(err.message || 'Media pack generation failed', { id: 'gen-pack' });
    },
  });
}