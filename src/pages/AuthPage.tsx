import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Button } from '../components/ui/Button';
import { FormField, INPUT_CLASSES } from '../components/ui/FormField';
import { useStore } from '../context/StoreContext';
import { useToast } from '../context/ToastContext';

export function AuthPage() {
  const {
    user,
    googleLoginEnabled,
    signInAsGuest,
    signInWithEmail,
    registerWithEmail,
    signInWithGoogle,
  } = useStore();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirectTarget = searchParams.get('redirect') ?? '/profile';

  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (user && !user.isAnonymous) {
    return (
      <div className="mx-auto max-w-lg px-4 py-12 sm:px-6 text-center">
        <div className="rounded-2xl border border-[#E8DFF0] bg-[#FFFFFF] p-8">
          <h1 className="text-2xl font-bold text-[#23192D]">
            You are signed in
          </h1>
          <p className="mt-2 text-sm text-[#5C4D6E]">
            Signed in as {user.email ?? 'ComfortCare Member'}.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Link to="/profile">
              <Button>Go to Profile</Button>
            </Link>
            <Link to="/shop">
              <Button variant="outline">Browse Shop</Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const handleGuest = async () => {
    setError(null);
    setSubmitting(true);
    try {
      await signInAsGuest();
      navigate(redirectTarget);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to start guest session.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      if (mode === 'login') {
        await signInWithEmail(email.trim(), password);
      } else {
        await registerWithEmail(email.trim(), password, fullName.trim());
      }
      navigate(redirectTarget);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Authentication failed.';
      setError(msg);
      showToast(msg, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-lg px-4 py-10 sm:px-6">
      <div className="rounded-2xl border border-[#E8DFF0] bg-[#FFFFFF] p-6 sm:p-8">
        <h1 className="text-2xl font-bold text-[#23192D]">
          {mode === 'login' ? 'Sign In to ComfortCare' : 'Create an Account'}
        </h1>
        <p className="mt-1.5 text-sm text-[#5C4D6E]">
          Save your wishlist, keep your cart across devices, or test checkout without signing up using Guest Access.
        </p>

        {/* Prominent Continue as Guest */}
        <div className="mt-5 rounded-xl border border-[#C8A9E8] bg-[#FFF9F2] p-4">
          <p className="text-sm font-semibold text-[#23192D]">
            Prefer not to create an account right now?
          </p>
          <p className="mt-1 text-xs text-[#5C4D6E]">
            Guest Access lets you use the cart, wishlist, and demonstration checkout immediately. You can link an email or Google account later.
          </p>
          <div className="mt-3">
            <Button
              variant="secondary"
              fullWidth
              loading={submitting}
              onClick={() => void handleGuest()}
            >
              Continue as Guest
            </Button>
          </div>
        </div>

        {/* Mode Tabs */}
        <div
          role="tablist"
          aria-label="Account sign in or registration"
          className="mt-6 grid grid-cols-2 gap-2 rounded-xl bg-[#FFF9F2] p-1 border border-[#E8DFF0]"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'login'}
            onClick={() => {
              setMode('login');
              setError(null);
            }}
            className={`min-h-[44px] rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
              mode === 'login'
                ? 'bg-[#FFFFFF] text-[#68458A] shadow-xs'
                : 'text-[#5C4D6E] hover:text-[#23192D]'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'register'}
            onClick={() => {
              setMode('register');
              setError(null);
            }}
            className={`min-h-[44px] rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
              mode === 'register'
                ? 'bg-[#FFFFFF] text-[#68458A] shadow-xs'
                : 'text-[#5C4D6E] hover:text-[#23192D]'
            }`}
          >
            Create Account
          </button>
        </div>

        {error && (
          <div
            role="alert"
            className="mt-4 rounded-xl border border-rose-300 bg-rose-50 p-3.5 text-sm text-rose-900"
          >
            {error}
          </div>
        )}

        <form onSubmit={(e) => void handleSubmit(e)} className="mt-5 space-y-4">
          {mode === 'register' && (
            <FormField id="auth-fullname" label="Full Name" required>
              <input
                id="auth-fullname"
                type="text"
                required
                minLength={2}
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Your name"
                className={INPUT_CLASSES}
              />
            </FormField>
          )}

          <FormField id="auth-email" label="Email Address" required>
            <input
              id="auth-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className={INPUT_CLASSES}
            />
          </FormField>

          <FormField
            id="auth-password"
            label="Password"
            hint={mode === 'register' ? 'Minimum 6 characters.' : undefined}
            required
          >
            <input
              id="auth-password"
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className={INPUT_CLASSES}
            />
          </FormField>

          <Button type="submit" size="lg" fullWidth loading={submitting}>
            {mode === 'login' ? 'Sign In' : 'Create Account'}
          </Button>
        </form>

        {/* Continue with Google */}
        <div className="mt-5 border-t border-[#E8DFF0] pt-5">
          <Button
            variant="outline"
            fullWidth
            disabled={!googleLoginEnabled || submitting}
            onClick={() => void signInWithGoogle()}
          >
            Continue with Google
          </Button>
          {!googleLoginEnabled && (
            <p className="mt-2 text-xs text-[#5C4D6E] text-center">
              Google login is disabled until Google OAuth is configured in Supabase and{' '}
              <code>VITE_ENABLE_GOOGLE_LOGIN=true</code> is set.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
