import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import toast from 'react-hot-toast';
import {
  CheckCircle2,
  Clock,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  RotateCcw,
  Send,
} from 'lucide-react';
import { SEO } from '@/components/common/SEO';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';

const contactSchema = z.object({
  name: z.string().trim().min(2, 'Please enter your name'),
  email: z.string().trim().email('Please enter a valid email'),
  subject: z.string().trim().min(3, 'Please enter a subject'),
  message: z.string().trim().min(10, 'Message must be at least 10 characters'),
});

type ContactValues = z.infer<typeof contactSchema>;

export const ContactPage: React.FC = () => {
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ContactValues>({
    resolver: zodResolver(contactSchema),
  });

  const onSubmit = async () => {
    setLoading(true);
    await new Promise((r) => setTimeout(r, 650));
    setLoading(false);
    setSent(true);
    toast.success('Demo contact form validated — no external email sent.');
  };

  const inputCls =
    'w-full rounded-md border border-ink/16 bg-paper/60 px-4 py-2.5 text-sm text-ink placeholder:text-stone/70 focus:border-terracotta-dark focus:bg-cream focus:outline-none';

  return (
    <div className="bg-paper pb-20 pt-24 text-ink sm:pt-28">
      <SEO title="Contact Zolo tours & travels" path="/contact" />

      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-10">
        <div className="border-b border-ink/12 pb-8">
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-terracotta-dark">
            Get in Touch
          </p>
          <h1 className="mt-2 font-serif text-4xl font-medium tracking-tight text-ink sm:text-6xl">
            Contact Us
          </h1>
          <p className="mt-3 max-w-2xl text-sm text-stone">
            Verified office address, phone, WhatsApp, and email fields are intentionally marked as pending until confirmed by the client.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <div className="space-y-5 rounded-lg border border-ink/14 bg-cream p-6">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-serif text-2xl font-medium text-ink">
                  Zolo tours &amp; travels
                </h2>
                <Badge variant="amber" tone="light">
                  Pending Client Details
                </Badge>
              </div>

              <div className="divide-y divide-ink/10 text-sm">
                <div className="flex items-start gap-3 py-3.5">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brass-dark" />
                  <div>
                    <span className="block font-medium text-ink">Office Address</span>
                    <span className="text-stone">Pending verified address from client</span>
                  </div>
                </div>

                <div className="flex items-start gap-3 py-3.5">
                  <Phone className="mt-0.5 h-4 w-4 shrink-0 text-brass-dark" />
                  <div>
                    <span className="block font-medium text-ink">Telephone</span>
                    <span className="text-stone">Pending verified phone line</span>
                  </div>
                </div>

                <div className="flex items-start gap-3 py-3.5">
                  <MessageCircle className="mt-0.5 h-4 w-4 shrink-0 text-brass-dark" />
                  <div>
                    <span className="block font-medium text-ink">WhatsApp Desk</span>
                    <span className="text-stone">Pending verified business number</span>
                  </div>
                </div>

                <div className="flex items-start gap-3 py-3.5">
                  <Mail className="mt-0.5 h-4 w-4 shrink-0 text-brass-dark" />
                  <div>
                    <span className="block font-medium text-ink">Official Email</span>
                    <span className="text-stone">Pending verified email address</span>
                  </div>
                </div>

                <div className="flex items-start gap-3 py-3.5">
                  <Clock className="mt-0.5 h-4 w-4 shrink-0 text-brass-dark" />
                  <div>
                    <span className="block font-medium text-ink">Business Hours</span>
                    <span className="font-medium text-terracotta-dark">
                      To be confirmed by client
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            {sent ? (
              <div className="rounded-lg border border-ink/16 bg-cream p-9 text-center">
                <CheckCircle2 className="mx-auto h-11 w-11 text-[#1F4A36]" />
                <h2 className="mt-4 font-serif text-3xl font-medium text-ink">
                  Demo Message Validated
                </h2>
                <p className="mt-2 text-sm text-stone">
                  Frontend Demonstration: Your contact form passed validation cleanly. No real email or support ticket was transmitted.
                </p>
                <Button
                  className="mt-6"
                  variant="outline"
                  tone="light"
                  icon={<RotateCcw className="h-4 w-4" />}
                  onClick={() => {
                    setSent(false);
                    reset();
                  }}
                >
                  Send Another Demo Message
                </Button>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit(onSubmit)}
                noValidate
                className="space-y-4 rounded-lg border border-ink/14 bg-cream p-6 sm:p-8"
              >
                <Badge variant="gold" tone="light">
                  Demo Contact Form — No Real Email Sent
                </Badge>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="cnt-name"
                      className="mb-1.5 block font-mono text-[10px] uppercase tracking-[0.12em] text-stone"
                    >
                      Name *
                    </label>
                    <input id="cnt-name" type="text" className={inputCls} {...register('name')} />
                    {errors.name && (
                      <p className="mt-1 text-xs text-[#8F2D2D]">{errors.name.message}</p>
                    )}
                  </div>
                  <div>
                    <label
                      htmlFor="cnt-email"
                      className="mb-1.5 block font-mono text-[10px] uppercase tracking-[0.12em] text-stone"
                    >
                      Email *
                    </label>
                    <input id="cnt-email" type="email" className={inputCls} {...register('email')} />
                    {errors.email && (
                      <p className="mt-1 text-xs text-[#8F2D2D]">{errors.email.message}</p>
                    )}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="cnt-subj"
                    className="mb-1.5 block font-mono text-[10px] uppercase tracking-[0.12em] text-stone"
                  >
                    Subject *
                  </label>
                  <input id="cnt-subj" type="text" className={inputCls} {...register('subject')} />
                  {errors.subject && (
                    <p className="mt-1 text-xs text-[#8F2D2D]">{errors.subject.message}</p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="cnt-msg"
                    className="mb-1.5 block font-mono text-[10px] uppercase tracking-[0.12em] text-stone"
                  >
                    Message *
                  </label>
                  <textarea id="cnt-msg" rows={4} className={inputCls} {...register('message')} />
                  {errors.message && (
                    <p className="mt-1 text-xs text-[#8F2D2D]">{errors.message.message}</p>
                  )}
                </div>

                <div className="flex gap-3 pt-1">
                  <Button type="submit" loading={loading} icon={<Send className="h-4 w-4" />}>
                    Send Demo Message
                  </Button>
                  <Button type="button" variant="ghost" tone="light" onClick={() => reset()}>
                    Reset
                  </Button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
