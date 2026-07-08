import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { motion } from 'framer-motion';
import { Eye, EyeOff, Zap } from 'lucide-react';
import { useAuthStore } from '@store/auth.store';
import { authService } from '@services/auth.service';
import toast from 'react-hot-toast';

const registerSchema = z.object({
  name:     z.string().min(2, 'Name must be at least 2 characters'),
  email:    z.string().email('Please enter a valid email'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
});

type RegisterFormData = z.infer<typeof registerSchema>;

export default function RegisterPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading]       = useState(false);
  const navigate                         = useNavigate();
  const setAuth                          = useAuthStore((s) => s.setAuth);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (data: RegisterFormData) => {
    setIsLoading(true);
    try {
      const response = await authService.register(data);
      setAuth(response.user, response.tokens.accessToken, response.tokens.refreshToken);
      toast.success(`Welcome to DFM AI, ${response.user.name}!`);
      navigate('/dashboard', { replace: true });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Registration failed. Please try again.';
      toast.error(msg);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
    >
      <div className="mb-8">
        <div className="flex items-center gap-2 mb-6">
          <div style={{ width: 32, height: 32, borderRadius: 10, background: '#3B82F6', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Zap size={16} color="#fff" />
          </div>
          <span style={{ fontFamily: 'Plus Jakarta Sans, sans-serif', fontWeight: 700, color: '#fff', fontSize: 14 }}>DFM AI</span>
        </div>
        <h1 style={{ fontFamily: 'Plus Jakarta Sans, sans-serif', fontWeight: 800, color: '#fff', fontSize: 28, marginBottom: 8 }}>
          Create your account
        </h1>
        <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: 14 }}>
          Start generating football media in minutes
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>

        <div>
          <label style={{ display: 'block', fontFamily: 'JetBrains Mono, monospace', fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'rgba(255,255,255,0.5)', marginBottom: 8 }}>Full Name</label>
          <input {...register('name')} type="text" autoComplete="name" placeholder="Dikachi Baron" style={{ width: '100%', padding: '12px 16px', borderRadius: 12, background: 'rgba(255,255,255,0.05)', border: `1px solid ${errors.name ? '#EF4444' : 'rgba(255,255,255,0.1)'}`, color: '#fff', fontSize: 14, outline: 'none', fontFamily: 'Inter, sans-serif' }} />
          {errors.name && <p style={{ color: '#F87171', fontSize: 12, marginTop: 4 }}>{errors.name.message}</p>}
        </div>

        <div>
          <label style={{ display: 'block', fontFamily: 'JetBrains Mono, monospace', fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'rgba(255,255,255,0.5)', marginBottom: 8 }}>Email</label>
          <input {...register('email')} type="email" autoComplete="email" placeholder="you@example.com" style={{ width: '100%', padding: '12px 16px', borderRadius: 12, background: 'rgba(255,255,255,0.05)', border: `1px solid ${errors.email ? '#EF4444' : 'rgba(255,255,255,0.1)'}`, color: '#fff', fontSize: 14, outline: 'none', fontFamily: 'Inter, sans-serif' }} />
          {errors.email && <p style={{ color: '#F87171', fontSize: 12, marginTop: 4 }}>{errors.email.message}</p>}
        </div>

        <div>
          <label style={{ display: 'block', fontFamily: 'JetBrains Mono, monospace', fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'rgba(255,255,255,0.5)', marginBottom: 8 }}>Password</label>
          <div style={{ position: 'relative' }}>
            <input {...register('password')} type={showPassword ? 'text' : 'password'} autoComplete="new-password" placeholder="Min. 8 characters" style={{ width: '100%', padding: '12px 48px 12px 16px', borderRadius: 12, background: 'rgba(255,255,255,0.05)', border: `1px solid ${errors.password ? '#EF4444' : 'rgba(255,255,255,0.1)'}`, color: '#fff', fontSize: 14, outline: 'none', fontFamily: 'Inter, sans-serif' }} />
            <button type="button" onClick={() => setShowPassword(!showPassword)} style={{ position: 'absolute', right: 14, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'rgba(255,255,255,0.4)', display: 'flex', alignItems: 'center' }}>
              {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
          {errors.password && <p style={{ color: '#F87171', fontSize: 12, marginTop: 4 }}>{errors.password.message}</p>}
        </div>

        <button type="submit" disabled={isLoading} style={{ width: '100%', padding: '14px', borderRadius: 12, background: isLoading ? 'rgba(59,130,246,0.5)' : '#3B82F6', border: 'none', color: '#fff', fontSize: 15, fontWeight: 600, fontFamily: 'Plus Jakarta Sans, sans-serif', cursor: isLoading ? 'not-allowed' : 'pointer', transition: 'all 0.15s', marginTop: 4 }}>
          {isLoading ? 'Creating account...' : 'Create Free Account'}
        </button>
      </form>

      <p style={{ textAlign: 'center', marginTop: 24, fontSize: 14, color: 'rgba(255,255,255,0.4)' }}>
        Already have an account?{' '}
        <Link to="/auth/login" style={{ color: '#3B82F6', textDecoration: 'none', fontWeight: 500 }}>Sign in</Link>
      </p>
    </motion.div>
  );
}