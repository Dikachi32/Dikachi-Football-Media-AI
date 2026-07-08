import { apiClient } from './api.client';
import type { ApiResponse, Subscription } from '@/types';

export interface Invoice {
  id: string;
  amount: number;
  currency: string;
  status: 'paid' | 'open' | 'void' | 'failed';
  description: string;
  invoicePdfUrl?: string;
  createdAt: string;
}

export const billingService = {
  createCheckout: (plan: 'creator' | 'pro' | 'agency') =>
    apiClient.post<ApiResponse<{ url: string }>>('/billing/checkout', { plan }),

  createPortal: () =>
    apiClient.post<ApiResponse<{ url: string }>>('/billing/portal'),

  getSubscription: () =>
    apiClient.get<ApiResponse<Subscription | null>>('/billing/subscription'),

  getInvoices: () =>
    apiClient.get<ApiResponse<Invoice[]>>('/billing/invoices'),
};