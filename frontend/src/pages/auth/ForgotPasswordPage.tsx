import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { motion } from 'framer-motion';
import { Zap, ArrowLeft } from 'lucide-react';
import { authService } from '@services/auth.service';
import toast from 'react-hot-toast';

const schema = z.object({
  email: z.string().email('Please enter a valid email'),
});

type FormData = z.infer<typeof schema>;

export default function ForgotPasswordPage() {
  const [isLoading, setIsLoading]   = useState(false);
  const [submitted, setSubmitted]   = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (data: FormData) => {
    setIsLoading(true);
    try {
      await authService.forgotPassword(data.email);
      setSubmitted(true);
    } catch {
      toast.error('Something went wrong. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}>
      <div className="mb-8">
        <div className="flex items-center gap-2 mb-6">
          <div style={{ width: 32, height: 32, borderRadius: 10, background: '#3B82F6', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Zap size={16} color="#fff" />
          </div>
          <span style={{ fontFamily: 'Plus Jakarta Sans, sans-serif', fontWeight: 700, color: '#fff', fontSize: 14 }}>DFM AI</span>
        </div>
        <h1 style={{ fontFamily: 'Plus Jakarta Sans, sans-serif', fontWeight: 800, color: '#fff', fontSize: 28, marginBottom: 8 }}>
          Reset your password
        </h1>
        <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: 14 }}>
          Enter your email and we'll send you a reset link
        </p>
      </div>

      {submitted ? (
        <div style={{ padding: 24, borderRadius: 16, background: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.2)', textAlign: 'center' }}>
          <p style={{ color: '#34D399', fontWeight: 600, marginBottom: 8 }}>Check your email</p>
          <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: 14 }}>We've sent a password reset link to your email address.</p>
        </div>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div>
            <label style={{ display: 'block', fontFamily: 'JetBrains Mono, monospace', fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'rgba(255,255,255,0.5)', marginBottom: 8 }}>Email</label>
            <input {...register('email')} type="email" placeholder="you@example.com" style={{ width: '100%', padding: '12px 16px', borderRadius: 12, background: 'rgba(255,255,255,0.05)', border: `1px solid ${errors.email ? '#EF4444' : 'rgba(255,255,255,0.1)'}`, color: '#fff', fontSize: 14, outline: 'none', fontFamily: 'Inter, sans-serif' }} />
            {errors.email && <p style={{ color: '#F87171', fontSize: 12, marginTop: 4 }}>{errors.email.message}</p>}
          </div>
          <button type="submit" disabled={isLoading} style={{ width: '100%', padding: '14px', borderRadius: 12, background: isLoading ? 'rgba(59,130,246,0.5)' : '#3B82F6', border: 'none', color: '#fff', fontSize: 15, fontWeight: 600, cursor: isLoading ? 'not-allowed' : 'pointer' }}>
            {isLoading ? 'Sending...' : 'Send Reset Link'}
          </button>
        </form>
      )}

      <div style={{ textAlign: 'center', marginTop: 24 }}>
        <Link to="/auth/login" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: 'rgba(255,255,255,0.4)', fontSize: 14, textDecoration: 'none' }}>
          <ArrowLeft size={14} /> Back to sign in
        </Link>
      </div>
    </motion.div>
  );
}