import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  User, Lock, Bell, Palette, Globe, CreditCard,
  Save, Eye, EyeOff,
} from 'lucide-react';
import { useAuthStore } from '@store/auth.store';
import { useUpdateProfile, useChangePassword } from '@hooks/useSettings';
import { Card, CardHeader } from '@components/ui/Card';
import { Button } from '@components/ui/Button';
import { Input } from '@components/ui/Input';
import { Badge } from '@components/ui/Badge';
import { cn } from '@utils/cn';
import { ROUTES } from '@utils/constants';
import { useNavigate } from 'react-router-dom';

const SECTIONS = [
  { id: 'profile',      label: 'Profile',       icon: <User className="w-4 h-4" /> },
  { id: 'password',     label: 'Password',      icon: <Lock className="w-4 h-4" /> },
  { id: 'notifications',label: 'Notifications',  icon: <Bell className="w-4 h-4" /> },
  { id: 'appearance',   label: 'Theme',          icon: <Palette className="w-4 h-4" /> },
  { id: 'language',     label: 'Language',       icon: <Globe className="w-4 h-4" /> },
  { id: 'billing',      label: 'Billing',        icon: <CreditCard className="w-4 h-4" /> },
];

const profileSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters').max(100),
});
type ProfileForm = z.infer<typeof profileSchema>;

const passwordSchema = z.object({
  currentPassword: z.string().min(1, 'Required'),
  newPassword: z.string().min(8, 'Must be at least 8 characters').regex(
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
    'Must include uppercase, lowercase and a number'
  ),
});
type PasswordForm = z.infer<typeof passwordSchema>;

export default function SettingsPage() {
  const [activeSection, setActiveSection] = useState('profile');
  const { user } = useAuthStore();
  const navigate = useNavigate();

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-12">

      <div>
        <p className="label-mono mb-1">Settings</p>
        <h1 className="font-heading font-bold text-white text-2xl">
          Account Settings
        </h1>
        <p className="text-white/40 text-sm mt-1">
          Manage your profile, security and preferences.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">

        {/* Sidebar nav */}
        <div className="md:col-span-1">
          <div className="space-y-1 sticky top-24">
            {SECTIONS.map((section) => (
              <button
                key={section.id}
                onClick={() => {
                  if (section.id === 'billing') {
                    navigate(ROUTES.BILLING);
                    return;
                  }
                  setActiveSection(section.id);
                }}
                className={cn(
                  'w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-body transition-all',
                  activeSection === section.id
                    ? 'bg-brand-accent/15 border border-brand-accent/25 text-white'
                    : 'text-white/50 hover:text-white/80 hover:bg-white/5'
                )}
              >
                {section.icon}
                {section.label}
              </button>
            ))}
          </div>
        </div>

        {/* Content */}
        <div className="md:col-span-3 space-y-6">
          {activeSection === 'profile' && <ProfileSection />}
          {activeSection === 'password' && <PasswordSection />}
          {activeSection === 'notifications' && <NotificationsSection />}
          {activeSection === 'appearance' && <AppearanceSection />}
          {activeSection === 'language' && <LanguageSection />}
        </div>
      </div>
    </div>
  );
}

// ── Profile Section ─────────────────────────────────────────────────────────

function ProfileSection() {
  const { user } = useAuthStore();
  const updateProfile = useUpdateProfile();

  const { register, handleSubmit, formState: { errors, isDirty } } = useForm<ProfileForm>({
    resolver: zodResolver(profileSchema),
    defaultValues: { name: user?.name ?? '' },
  });

  const onSubmit = (data: ProfileForm) => updateProfile.mutate(data);

  return (
    <Card>
      <CardHeader
        title="Profile Information"
        description="Update your name and account details"
        icon={<User className="w-4 h-4" />}
      />
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {/* Avatar */}
        <div className="flex items-center gap-4 mb-4">
          <div className="w-16 h-16 rounded-2xl bg-brand-accent flex items-center justify-center shrink-0">
            <span className="font-heading font-bold text-white text-2xl">
              {user?.name?.[0]?.toUpperCase() ?? 'U'}
            </span>
          </div>
          <div>
            <p className="font-body text-sm text-white/60">
              Profile picture
            </p>
            <p className="font-mono text-xs text-white/30 mt-0.5">
              Avatar generated from your initials
            </p>
          </div>
        </div>

        <Input
          label="Full Name"
          fullWidth
          error={errors.name?.message}
          {...register('name')}
        />

        <Input
          label="Email Address"
          value={user?.email ?? ''}
          disabled
          fullWidth
          hint="Email cannot be changed. Contact support if you need help."
        />

        <div className="flex items-center gap-3 pt-2">
          <div>
            <p className="font-body text-sm text-white/60 mb-1.5">Account Plan</p>
            <Badge variant={user?.plan === 'free' ? 'default' : 'pro'} dot>
              {user?.plan?.toUpperCase()} PLAN
            </Badge>
          </div>
          <div>
            <p className="font-body text-sm text-white/60 mb-1.5">Credits</p>
            <Badge variant="accent">{user?.credits ?? 0} credits</Badge>
          </div>
          <div>
            <p className="font-body text-sm text-white/60 mb-1.5">Role</p>
            <Badge variant="default">{user?.role?.toUpperCase()}</Badge>
          </div>
        </div>

        <Button
          type="submit"
          leftIcon={<Save className="w-4 h-4" />}
          disabled={!isDirty}
          loading={updateProfile.isPending}
        >
          Save Changes
        </Button>
      </form>
    </Card>
  );
}

// ── Password Section ────────────────────────────────────────────────────────

function PasswordSection() {
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const changePassword = useChangePassword();

  const { register, handleSubmit, formState: { errors }, reset } = useForm<PasswordForm>({
    resolver: zodResolver(passwordSchema),
  });

  const onSubmit = (data: PasswordForm) =>
    changePassword.mutate(data, { onSuccess: () => reset() });

  return (
    <Card>
      <CardHeader
        title="Change Password"
        description="Update your account password"
        icon={<Lock className="w-4 h-4" />}
      />
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 max-w-sm">
        <Input
          label="Current Password"
          type={showCurrent ? 'text' : 'password'}
          fullWidth
          error={errors.currentPassword?.message}
          rightElement={
            <button type="button" onClick={() => setShowCurrent(!showCurrent)} className="text-white/30 hover:text-white/60">
              {showCurrent ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          }
          {...register('currentPassword')}
        />
        <Input
          label="New Password"
          type={showNew ? 'text' : 'password'}
          fullWidth
          hint="Must include uppercase, lowercase, and a number"
          error={errors.newPassword?.message}
          rightElement={
            <button type="button" onClick={() => setShowNew(!showNew)} className="text-white/30 hover:text-white/60">
              {showNew ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          }
          {...register('newPassword')}
        />
        <Button type="submit" loading={changePassword.isPending}>
          Update Password
        </Button>
      </form>
    </Card>
  );
}

// ── Notifications Section ───────────────────────────────────────────────────

function NotificationsSection() {
  const [prefs, setPrefs] = useState({
    matchAlerts: true,
    creditAlerts: true,
    productUpdates: false,
    weeklyDigest: true,
  });

  const items = [
    { key: 'matchAlerts', label: 'Match Alerts', desc: 'Notify me about upcoming matches for tracked teams' },
    { key: 'creditAlerts', label: 'Credit Alerts', desc: 'Notify me when my credits are running low' },
    { key: 'productUpdates', label: 'Product Updates', desc: 'New features and platform announcements' },
    { key: 'weeklyDigest', label: 'Weekly Digest', desc: 'Summary of your weekly content generation activity' },
  ] as const;

  return (
    <Card>
      <CardHeader
        title="Notification Preferences"
        description="Choose what you want to be notified about"
        icon={<Bell className="w-4 h-4" />}
      />
      <div className="space-y-3">
        {items.map((item) => (
          <div key={item.key} className="flex items-center justify-between p-3 rounded-xl bg-white/3 border border-white/8">
            <div>
              <p className="font-body text-sm font-medium text-white">{item.label}</p>
              <p className="font-mono text-xs text-white/30 mt-0.5">{item.desc}</p>
            </div>
            <button
              onClick={() => setPrefs((p) => ({ ...p, [item.key]: !p[item.key] }))}
              className={cn(
                'relative w-11 h-6 rounded-full transition-all border',
                prefs[item.key] ? 'bg-brand-accent border-brand-accent' : 'bg-white/10 border-white/20'
              )}
            >
              <span className={cn('absolute top-0.5 w-5 h-5 rounded-full bg-white shadow transition-all', prefs[item.key] ? 'left-5' : 'left-0.5')} />
            </button>
          </div>
        ))}
      </div>
    </Card>
  );
}

// ── Appearance Section ──────────────────────────────────────────────────────

function AppearanceSection() {
  return (
    <Card>
      <CardHeader
        title="Appearance"
        description="Customize how Dikachi Football Media AI looks"
        icon={<Palette className="w-4 h-4" />}
      />
      <div className="space-y-3">
        <div className="flex items-center justify-between p-3 rounded-xl bg-white/3 border border-white/8">
          <div>
            <p className="font-body text-sm font-medium text-white">Theme</p>
            <p className="font-mono text-xs text-white/30 mt-0.5">
              Dark mode is currently the only available theme
            </p>
          </div>
          <Badge variant="active" dot>Dark Mode</Badge>
        </div>
      </div>
    </Card>
  );
}

// ── Language Section ────────────────────────────────────────────────────────

function LanguageSection() {
  const LANGUAGES = [
    { code: 'en', label: 'English', flag: '🇬🇧' },
    { code: 'fr', label: 'Français', flag: '🇫🇷' },
    { code: 'es', label: 'Español', flag: '🇪🇸' },
    { code: 'pt', label: 'Português', flag: '🇵🇹' },
    { code: 'ar', label: 'العربية', flag: '🇸🇦' },
    { code: 'sw', label: 'Kiswahili', flag: '🇰🇪' },
  ];
  const [selected, setSelected] = useState('en');

  return (
    <Card>
      <CardHeader
        title="Language"
        description="Choose your preferred content language"
        icon={<Globe className="w-4 h-4" />}
      />
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
        {LANGUAGES.map((lang) => (
          <button
            key={lang.code}
            onClick={() => setSelected(lang.code)}
            className={cn(
              'flex items-center gap-2 p-3 rounded-xl border transition-all',
              selected === lang.code
                ? 'bg-brand-accent/15 border-brand-accent/25 text-white'
                : 'border-white/8 text-white/50 hover:border-white/15'
            )}
          >
            <span className="text-lg">{lang.flag}</span>
            <span className="font-body text-sm">{lang.label}</span>
          </button>
        ))}
      </div>
      <p className="font-mono text-xs text-white/25 mt-4">
        Note: AI-generated content will be created in English regardless of UI language for now.
      </p>
    </Card>
  );
}