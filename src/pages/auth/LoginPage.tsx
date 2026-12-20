import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Eye, EyeOff, KeyRound, Lock, Mail, Smartphone } from 'lucide-react';
import { useAuthStore } from '@/stores/auth';
import { SEO } from '@/components/common/SEO';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Feedback';

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const loginDemo = useAuthStore((s) => s.loginDemo);

  const [mode, setMode] = useState<'email' | 'otp'>('email');
  const [email, setEmail] = useState('demo@saestravels.com');
  const [password, setPassword] = useState('demo1234');
  const [showPass, setShowPass] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);

  const [phone, setPhone] = useState('9840012345');
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [resendTimer, setResendTimer] = useState(0);

  const [forgotOpen, setForgotOpen] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetSent, setResetSent] = useState(false);

  useEffect(() => {
    if (resendTimer <= 0) return;
    const t = window.setInterval(() => setResendTimer((s) => (s > 0 ? s - 1 : 0)), 1000);
    return () => window.clearInterval(t);
  }, [resendTimer]);

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      toast.error('Please enter email and password.');
      return;
    }
    setLoading(true);
    await new Promise((r) => setTimeout(r, 450));
    loginDemo('customer', { email: email.trim() });
    setLoading(false);
    toast.success('Signed into Customer Demo Dashboard.');
    navigate('/dashboard');
  };

  const handleSendOtp = () => {
    if (!/^\d{10}$/.test(phone.trim())) {
      toast.error('Enter a valid 10-digit Indian mobile number.');
      return;
    }
    setOtpSent(true);
    setResendTimer(30);
    toast.success('Demo OTP simulated (use 123456 — no real SMS sent).');
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (otpCode.trim().length < 4) {
      toast.error('Enter the 4–6 digit demo OTP.');
      return;
    }
    setLoading(true);
    await new Promise((r) => setTimeout(r, 450));
    loginDemo('customer', { phone: `+91 ${phone.trim()}` });
    setLoading(false);
    toast.success('Demo OTP verified — entered Customer Portal.');
    navigate('/dashboard');
  };

  const inputCls =
    'w-full rounded-md border border-hairline bg-surface px-3.5 py-2.5 text-sm text-ink placeholder:text-stone/70 transition-colors focus:border-gold-dark focus:bg-white focus:outline-none';

  return (
    <div className="flex min-h-[calc(100svh-68px)] items-center justify-center bg-surface px-4 pb-16 pt-28 text-ink">
      <SEO title="Customer Demo Login" path="/auth/login" />

      <div className="w-full max-w-md rounded-xl border border-hairline bg-white p-7 shadow-editorial-lg sm:p-9">
        <div className="text-center">
          <Link to="/" className="inline-block leading-none">
            <span className="block font-serif text-2xl font-medium tracking-[0.14em] text-ink">
              ZOLO
            </span>
            <span className="mt-0.5 block text-[10px] tracking-[0.1em] text-stone">
              tours &amp; travels
            </span>
          </Link>
          <div className="mt-4">
            <Badge variant="amber" tone="light">
              Frontend Demo Authentication
            </Badge>
          </div>
          <h1 className="mt-3 font-serif text-3xl font-medium text-ink">Traveller Sign In</h1>
          <p className="mt-1 text-xs text-stone">
            Local browser session demonstration — no server identity provider connected.
          </p>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-1.5 rounded-md border border-hairline bg-surface-muted p-1">
          <button
            type="button"
            onClick={() => setMode('email')}
            className={`flex items-center justify-center gap-1.5 rounded-sm py-2 text-xs font-medium transition-colors ${
              mode === 'email' ? 'bg-ink text-paper' : 'text-stone hover:text-ink'
            }`}
          >
            <Mail className="h-3.5 w-3.5" /> Email
          </button>
          <button
            type="button"
            onClick={() => setMode('otp')}
            className={`flex items-center justify-center gap-1.5 rounded-sm py-2 text-xs font-medium transition-colors ${
              mode === 'otp' ? 'bg-ink text-paper' : 'text-stone hover:text-ink'
            }`}
          >
            <Smartphone className="h-3.5 w-3.5" /> Mobile OTP
          </button>
        </div>

        {mode === 'email' ? (
          <form onSubmit={handleEmailLogin} className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="login-email"
                className="mb-1.5 block font-mono text-[10px] uppercase tracking-[0.12em] text-stone"
              >
                Email Address
              </label>
              <input
                id="login-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={inputCls}
              />
            </div>

            <div>
              <label
                htmlFor="login-pass"
                className="mb-1.5 block font-mono text-[10px] uppercase tracking-[0.12em] text-stone"
              >
                Password
              </label>
              <div className="relative">
                <input
                  id="login-pass"
                  type={showPass ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={inputCls}
                />
                <button
                  type="button"
                  onClick={() => setShowPass((v) => !v)}
                  aria-label={showPass ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-stone hover:text-ink"
                >
                  {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs">
              <label className="flex cursor-pointer items-center gap-2 text-stone">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="accent-[#9E5A3E]"
                />
                <span>Remember demo session</span>
              </label>
              <button
                type="button"
                onClick={() => {
                  setResetSent(false);
                  setResetEmail(email);
                  setForgotOpen(true);
                }}
                className="font-medium text-terracotta-dark hover:underline"
              >
                Forgot Password?
              </button>
            </div>

            <Button
              type="submit"
              size="lg"
              loading={loading}
              className="w-full"
              icon={<Lock className="h-4 w-4" />}
            >
              Sign In (Demo)
            </Button>
          </form>
        ) : (
          <form onSubmit={handleVerifyOtp} className="mt-6 space-y-4">
            <div className="rounded-md border border-brass/40 bg-[#F2E9D5] p-3 text-[11px] text-[#5F4B26]">
              Demo Mode: Simulates an OTP sequence locally and does NOT send a real SMS.
            </div>

            <div>
              <label
                htmlFor="otp-phone"
                className="mb-1.5 block font-mono text-[10px] uppercase tracking-[0.12em] text-stone"
              >
                Indian Mobile Number
              </label>
              <div className="flex gap-2">
                <span className="flex items-center rounded-md border border-ink/16 bg-paper px-3 font-mono text-sm text-ink">
                  +91
                </span>
                <input
                  id="otp-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="9840012345"
                  className={`${inputCls} tabular-nums`}
                />
              </div>
            </div>

            {!otpSent ? (
              <Button type="button" size="lg" className="w-full" onClick={handleSendOtp}>
                Send Demo OTP
              </Button>
            ) : (
              <>
                <div>
                  <label
                    htmlFor="otp-code"
                    className="mb-1.5 block font-mono text-[10px] uppercase tracking-[0.12em] text-stone"
                  >
                    Enter Demo OTP (e.g. 123456)
                  </label>
                  <input
                    id="otp-code"
                    type="text"
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value)}
                    placeholder="123456"
                    className={`${inputCls} text-center font-mono tracking-widest`}
                  />
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-stone tabular-nums">
                    {resendTimer > 0 ? `Resend in ${resendTimer}s` : 'Ready to resend'}
                  </span>
                  <button
                    type="button"
                    disabled={resendTimer > 0}
                    onClick={handleSendOtp}
                    className="font-medium text-terracotta-dark hover:underline disabled:opacity-40"
                  >
                    Resend Demo OTP
                  </button>
                </div>
                <Button type="submit" size="lg" loading={loading} className="w-full">
                  Verify &amp; Enter Dashboard (Demo)
                </Button>
              </>
            )}
          </form>
        )}

        <div className="mt-6 border-t border-ink/12 pt-5 text-center text-xs text-stone">
          New to Zolo tours &amp; travels?{' '}
          <Link to="/auth/register" className="font-semibold text-terracotta-dark hover:underline">
            Create Demo Account
          </Link>
        </div>

        <div className="mt-4 flex justify-center gap-5 text-[11px] font-medium text-stone">
          <Link to="/b2b/login" className="hover:text-ink">
            B2B Agent Portal →
          </Link>
          <Link to="/admin" className="hover:text-ink">
            Admin Demo →
          </Link>
        </div>
      </div>

      <Modal
        open={forgotOpen}
        onClose={() => setForgotOpen(false)}
        title="Password Recovery (Demo)"
      >
        {resetSent ? (
          <div className="space-y-4 text-sm">
            <p className="text-[#1F4A36]">
              Demo feedback: Simulated recovery confirmation shown for <strong>{resetEmail}</strong>.
            </p>
            <p className="text-xs text-stone">
              No actual password reset email was dispatched because this application is frontend-only.
            </p>
            <Button onClick={() => setForgotOpen(false)}>Close</Button>
          </div>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!resetEmail.trim()) return;
              setResetSent(true);
            }}
            className="space-y-4"
          >
            <p className="text-xs text-stone">
              Enter your email to preview the password recovery state (no real email will be sent).
            </p>
            <input
              type="email"
              required
              value={resetEmail}
              onChange={(e) => setResetEmail(e.target.value)}
              placeholder="you@example.com"
              className={inputCls}
            />
            <Button type="submit" icon={<KeyRound className="h-4 w-4" />}>
              Simulate Recovery Feedback
            </Button>
          </form>
        )}
      </Modal>
    </div>
  );
};
