import { useQuery, useMutation } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { billingService } from '@services/billing.service';

export function useSubscription() {
  return useQuery({
    queryKey: ['billing', 'subscription'],
    queryFn: () => billingService.getSubscription(),
    select: (res) => res.data,
    staleTime: 1000 * 60 * 5,
  });
}

export function useInvoices() {
  return useQuery({
    queryKey: ['billing', 'invoices'],
    queryFn: () => billingService.getInvoices(),
    select: (res) => res.data,
    staleTime: 1000 * 60 * 5,
  });
}

export function useCreateCheckout() {
  return useMutation({
    mutationFn: (plan: 'creator' | 'pro' | 'agency') => billingService.createCheckout(plan),
    onSuccess: (res) => {
      if (res.data?.url) {
        window.location.href = res.data.url;
      }
    },
    onError: (err: { message: string }) => {
      toast.error(err.message || 'Could not start checkout');
    },
  });
}

export function useCreatePortal() {
  return useMutation({
    mutationFn: () => billingService.createPortal(),
    onSuccess: (res) => {
      if (res.data?.url) {
        window.location.href = res.data.url;
      }
    },
    onError: (err: { message: string }) => {
      toast.error(err.message || 'Could not open billing portal');
    },
  });
}