import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import toast from 'react-hot-toast';
import { UserPlus } from 'lucide-react';
import { useAuthStore } from '@/stores/auth';
import { SEO } from '@/components/common/SEO';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';

const registerSchema = z
  .object({
    firstName: z.string().trim().min(2, 'First name required'),
    lastName: z.string().trim().min(1, 'Last name required'),
    email: z.string().trim().email('Valid email required'),
    mobile: z.string().trim().regex(/^\d{7,15}$/, 'Valid mobile number required'),
    password: z.string().min(6, 'Minimum 6 characters'),
    confirmPassword: z.string(),
    terms: z.boolean().refine((v) => v === true, 'Please accept demo terms'),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

type RegisterValues = z.infer<typeof registerSchema>;

export const RegisterPage: React.FC = () => {
  const navigate = useNavigate();
  const registerDemo = useAuthStore((s) => s.registerDemo);
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (data: RegisterValues) => {
    setLoading(true);
    await new Promise((r) => setTimeout(r, 500));
    registerDemo({
      firstName: data.firstName,
      lastName: data.lastName,
      email: data.email,
      phone: `+91 ${data.mobile}`,
    });
    setLoading(false);
    toast.success('Demo profile created locally in browser storage.');
    navigate('/dashboard');
  };

  const inputCls =
    'w-full rounded-md border border-hairline bg-surface px-3.5 py-2.5 text-sm text-ink placeholder:text-stone/70 transition-colors focus:border-gold-dark focus:bg-white focus:outline-none';
  const errCls = 'mt-1 text-xs text-red-700';

  return (
    <div className="flex min-h-[calc(100svh-68px)] items-center justify-center bg-surface px-4 pb-16 pt-28 text-ink">
      <SEO title="Customer Demo Registration" path="/auth/register" />

      <div className="w-full max-w-lg rounded-xl border border-hairline bg-white p-7 shadow-editorial-lg sm:p-9">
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
              Demo Account Registration
            </Badge>
          </div>
          <h1 className="mt-3 font-serif text-3xl font-medium text-ink">
            Create Traveller Account
          </h1>
          <p className="mt-1 text-xs text-stone">
            Stores your entered name, email, and mobile locally in{' '}
            <code className="font-mono text-ink">saes-user</code> for this demo session.
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-6 space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="reg-fn"
                className="mb-1 block font-mono text-[10px] uppercase tracking-[0.12em] text-stone"
              >
                First Name *
              </label>
              <input id="reg-fn" type="text" className={inputCls} {...register('firstName')} />
              {errors.firstName && <p className={errCls}>{errors.firstName.message}</p>}
            </div>
            <div>
              <label
                htmlFor="reg-ln"
                className="mb-1 block font-mono text-[10px] uppercase tracking-[0.12em] text-stone"
              >
                Last Name *
              </label>
              <input id="reg-ln" type="text" className={inputCls} {...register('lastName')} />
              {errors.lastName && <p className={errCls}>{errors.lastName.message}</p>}
            </div>
          </div>

          <div>
            <label
              htmlFor="reg-email"
              className="mb-1 block font-mono text-[10px] uppercase tracking-[0.12em] text-stone"
            >
              Email *
            </label>
            <input id="reg-email" type="email" className={inputCls} {...register('email')} />
            {errors.email && <p className={errCls}>{errors.email.message}</p>}
          </div>

          <div>
            <label
              htmlFor="reg-mob"
              className="mb-1 block font-mono text-[10px] uppercase tracking-[0.12em] text-stone"
            >
              Mobile Number *
            </label>
            <div className="flex gap-2">
              <span className="flex items-center rounded-md border border-ink/16 bg-paper px-3 font-mono text-xs text-ink">
                +91
              </span>
              <input id="reg-mob" type="tel" className={`${inputCls} tabular-nums`} {...register('mobile')} />
            </div>
            {errors.mobile && <p className={errCls}>{errors.mobile.message}</p>}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="reg-pw"
                className="mb-1 block font-mono text-[10px] uppercase tracking-[0.12em] text-stone"
              >
                Password *
              </label>
              <input id="reg-pw" type="password" className={inputCls} {...register('password')} />
              {errors.password && <p className={errCls}>{errors.password.message}</p>}
            </div>
            <div>
              <label
                htmlFor="reg-cpw"
                className="mb-1 block font-mono text-[10px] uppercase tracking-[0.12em] text-stone"
              >
                Confirm Password *
              </label>
              <input
                id="reg-cpw"
                type="password"
                className={inputCls}
                {...register('confirmPassword')}
              />
              {errors.confirmPassword && <p className={errCls}>{errors.confirmPassword.message}</p>}
            </div>
          </div>

          <div>
            <label className="flex cursor-pointer items-start gap-2.5 text-xs text-stone">
              <input type="checkbox" className="mt-0.5 accent-[#9E5A3E]" {...register('terms')} />
              <span>
                I understand this is a frontend demo and accept the{' '}
                <Link to="/terms" className="font-medium text-terracotta-dark underline">
                  Terms template
                </Link>
                .
              </span>
            </label>
            {errors.terms && <p className={errCls}>{errors.terms.message}</p>}
          </div>

          <Button
            type="submit"
            size="lg"
            loading={loading}
            className="w-full"
            icon={<UserPlus className="h-4 w-4" />}
          >
            Register Demo Account
          </Button>
        </form>

        <p className="mt-5 text-center text-xs text-stone">
          Already have a demo account?{' '}
          <Link to="/auth/login" className="font-semibold text-terracotta-dark hover:underline">
            Sign In
          </Link>
        </p>
      </div>
    </div>
  );
};
