import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Briefcase, Eye, EyeOff, Lock } from 'lucide-react';
import { useAuthStore } from '@/stores/auth';
import { SEO } from '@/components/common/SEO';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';

export const B2BLogin: React.FC = () => {
  const navigate = useNavigate();
  const loginDemo = useAuthStore((s) => s.loginDemo);
  const [email, setEmail] = useState('agent@saestravels.com');
  const [password, setPassword] = useState('agentdemo2026');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      toast.error('Enter agent email and password.');
      return;
    }
    setLoading(true);
    await new Promise((r) => setTimeout(r, 450));
    loginDemo('agent', { email: email.trim() });
    setLoading(false);
    toast.success('Signed into B2B Agent Portal (Demo).');
    navigate('/b2b');
  };

  const inputCls =
    'w-full rounded-md border border-hairline bg-surface px-3.5 py-2.5 text-sm text-ink transition-colors focus:border-gold-dark focus:bg-white focus:outline-none';

  return (
    <div className="flex min-h-screen items-center justify-center bg-surface px-4 py-16 text-ink">
      <SEO title="B2B Travel Agent Portal Login" path="/b2b/login" />

      <div className="w-full max-w-md rounded-lg border border-hairline bg-white p-8 shadow-editorial-lg">
        <div className="text-center">
          <Link to="/" className="inline-block leading-none">
            <span className="block font-serif text-2xl font-medium tracking-[0.14em] text-ink">
              ZOLO
            </span>
            <span className="mt-0.5 block font-mono text-[10px] uppercase tracking-[0.14em] text-teal">
              Agent Portal · B2B
            </span>
          </Link>
          <div className="mt-4">
            <Badge variant="ocean" tone="light">
              Partner Agent Portal · Demo
            </Badge>
          </div>
          <h1 className="mt-3 font-serif text-3xl font-medium text-ink">Agent Sign In</h1>
          <p className="mt-1 text-xs text-stone">
            Demo Credentials Pre-filled:{' '}
            <code className="font-mono text-ink">agent@saestravels.com</code>
          </p>
        </div>

        <form onSubmit={handleLogin} className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="b2b-email"
              className="mb-1.5 block font-mono text-[10px] uppercase tracking-[0.12em] text-stone"
            >
              Partner Email
            </label>
            <input
              id="b2b-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={inputCls}
            />
          </div>

          <div>
            <label
              htmlFor="b2b-pass"
              className="mb-1.5 block font-mono text-[10px] uppercase tracking-[0.12em] text-stone"
            >
              Password
            </label>
            <div className="relative">
              <input
                id="b2b-pass"
                type={showPass ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={inputCls}
              />
              <button
                type="button"
                aria-label={showPass ? 'Hide password' : 'Show password'}
                onClick={() => setShowPass((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-stone hover:text-ink"
              >
                {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <Button
            type="submit"
            size="lg"
            variant="ink"
            loading={loading}
            className="w-full"
            icon={<Lock className="h-4 w-4" />}
          >
            Access B2B Portal (Demo)
          </Button>
        </form>

        <div className="mt-6 flex items-center justify-between border-t border-ink/12 pt-4 text-xs text-stone">
          <Link to="/" className="hover:text-ink">
            ← Public Website
          </Link>
          <span className="inline-flex items-center gap-1 font-mono text-ink tabular-nums">
            <Briefcase className="h-3.5 w-3.5 text-teal" /> AGT-00142
          </span>
        </div>
      </div>
    </div>
  );
};
