import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { authService } from '@services/auth.service';
import { useAuthStore } from '@store/auth.store';
import type { LoginPayload, RegisterPayload } from '@/types';
import { ROUTES } from '@utils/constants';

export function useLogin() {
  const navigate = useNavigate();
  const { setAuth } = useAuthStore();

  return useMutation({
    mutationFn: (payload: LoginPayload) => authService.login(payload),
    onSuccess: (response) => {
      const { user, tokens } = response.data;
      setAuth(user, tokens);
      toast.success(`Welcome back, ${user.name.split(' ')[0]}! ⚽`);
      navigate(ROUTES.DASHBOARD);
    },
    onError: (error: { message: string }) => {
      toast.error(error.message || 'Login failed. Please try again.');
    },
  });
}

export function useRegister() {
  const navigate = useNavigate();
  const { setAuth } = useAuthStore();

  return useMutation({
    mutationFn: (payload: RegisterPayload) => authService.register(payload),
    onSuccess: (response) => {
      const { user, tokens } = response.data;
      setAuth(user, tokens);
      toast.success("Account created! Let's create some football content. ⚽");
      navigate(ROUTES.DASHBOARD);
    },
    onError: (error: { message: string }) => {
      toast.error(error.message || 'Registration failed. Please try again.');
    },
  });
}

export function useForgotPassword() {
  return useMutation({
    mutationFn: (email: string) => authService.forgotPassword(email),
    onSuccess: () => {
      toast.success('Password reset link sent — check your inbox.');
    },
    onError: () => {
      toast.error('Something went wrong. Please try again.');
    },
  });
}

export function useLogout() {
  const navigate = useNavigate();
  const { logout } = useAuthStore();
  const queryClient = useQueryClient();

  return () => {
    authService.logout().catch(() => null);
    logout();
    queryClient.clear();
    navigate(ROUTES.AUTH.LOGIN);
    toast.success('Signed out successfully');
  };
}

export function useCurrentUser() {
  const { user, isAuthenticated } = useAuthStore();

  const query = useQuery({
    queryKey: ['auth', 'profile'],
    queryFn: () => authService.getProfile(),
    enabled: isAuthenticated && !!user,
    staleTime: 1000 * 60 * 5,
    select: (res) => res.data,
  });

  return { user: query.data ?? user, isLoading: query.isLoading };
}