import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import toast from 'react-hot-toast';
import { CheckCircle2, RotateCcw, Send } from 'lucide-react';
import { useCatalogStore } from '@/stores/catalog';
import { Button } from '@/components/ui/Button';
import { addDaysIso } from '@/utils/storage';

const VACATION_TYPES = [
  'Honeymoon',
  'Family Holiday',
  'Group Tour',
  'Solo Adventure',
  'Corporate Trip',
  'Educational Tour',
  'Spiritual Journey',
  'Cruise',
  'Luxury Retreat',
  'Wedding Celebration',
  'Customised',
];

const DEPARTURE_CITIES = [
  'Chennai',
  'Bengaluru',
  'Mumbai',
  'Delhi',
  'Hyderabad',
  'Kolkata',
  'Kochi',
  'Ahmedabad',
  'Pune',
  'Other',
];

const DIAL_CODES = ['+91', '+971', '+1', '+44', '+65'];

const BUDGET_OPTIONS = [
  'Under ₹15,000',
  '₹15,000 – ₹30,000',
  '₹30,000 – ₹50,000',
  '₹50,000 – ₹1,00,000',
  'Above ₹1,00,000',
];

const enquirySchema = z
  .object({
    fullName: z.string().trim().min(2, 'Please enter your full name'),
    city: z.string().trim().min(2, 'Please enter your city'),
    email: z.string().trim().email('Please enter a valid email address'),
    dialCode: z.string().min(2),
    phone: z
      .string()
      .trim()
      .regex(/^\d{7,15}$/, 'Enter a valid 7–15 digit phone number'),
    whatsappSame: z.boolean(),
    whatsappNumber: z.string().trim().optional(),
    destination: z.string().trim().min(2, 'Please enter a destination'),
    travelDate: z.string().min(4, 'Please select a preferred travel date'),
    flexibleDates: z.boolean(),
    adults: z.coerce.number().min(1, 'At least 1 adult is required').max(50),
    children: z.coerce.number().min(0).max(30),
    vacationType: z.string().min(1, 'Select a vacation type'),
    budget: z.string().min(1, 'Select a per-person budget'),
    departureCity: z.string().min(1, 'Select a departure city'),
    specialRequirements: z.string().optional(),
    consent: z.boolean().refine((val) => val === true, {
      message: 'Please provide contact consent to submit this demo enquiry',
    }),
  })
  .refine(
    (data) =>
      data.whatsappSame ||
      (data.whatsappNumber && /^\+?\d{7,15}$/.test(data.whatsappNumber.replace(/\s+/g, ''))),
    {
      message: 'Enter a valid WhatsApp number or mark same as phone',
      path: ['whatsappNumber'],
    },
  );

type EnquiryFormValues = z.infer<typeof enquirySchema>;

export const EnquiryForm: React.FC<{
  defaultDestination?: string;
  defaultPackage?: string;
}> = ({ defaultDestination = '', defaultPackage = '' }) => {
  const addEnquiry = useCatalogStore((s) => s.addEnquiry);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors },
  } = useForm<EnquiryFormValues>({
    resolver: zodResolver(enquirySchema),
    defaultValues: {
      fullName: '',
      city: 'Chennai',
      email: '',
      dialCode: '+91',
      phone: '',
      whatsappSame: true,
      whatsappNumber: '',
      destination: defaultDestination,
      travelDate: addDaysIso(30),
      flexibleDates: true,
      adults: 2,
      children: 0,
      vacationType: 'Family Holiday',
      budget: '₹50,000 – ₹1,00,000',
      departureCity: 'Chennai',
      specialRequirements: defaultPackage ? `Interested in: ${defaultPackage}` : '',
      consent: false,
    },
  });

  const whatsappSame = watch('whatsappSame');

  const onSubmit = async (data: EnquiryFormValues) => {
    setIsSubmitting(true);
    await new Promise((r) => setTimeout(r, 700));
    const created = addEnquiry({
      fullName: data.fullName,
      city: data.city,
      email: data.email,
      dialCode: data.dialCode,
      phone: data.phone,
      whatsappSame: data.whatsappSame,
      whatsappNumber: data.whatsappSame ? `${data.dialCode}${data.phone}` : data.whatsappNumber,
      destination: data.destination,
      packageTitle: defaultPackage || undefined,
      travelDate: data.travelDate,
      flexibleDates: data.flexibleDates,
      adults: data.adults,
      children: data.children,
      vacationType: data.vacationType,
      budget: data.budget,
      departureCity: data.departureCity,
      specialRequirements: data.specialRequirements,
    });
    setIsSubmitting(false);
    setSubmittedRef(created.reference);
    toast.success(`Demo enquiry saved locally (${created.reference})`);
  };

  if (submittedRef) {
    return (
      <div className="rounded-lg border border-ink/16 bg-cream p-8 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-[#263E36]/25 bg-[#E6EFEA] text-[#1F4A36]">
          <CheckCircle2 className="h-6 w-6" />
        </div>
        <p className="mt-4 font-mono text-[10px] uppercase tracking-[0.14em] text-terracotta-dark">
          Demo Enquiry Recorded
        </p>
        <h3 className="mt-2 font-serif text-3xl font-medium text-ink">
          Thank you for planning with Zolo tours &amp; travels
        </h3>
        <p className="mt-3 text-sm text-stone">
          Demo Enquiry Reference:{' '}
          <strong className="font-mono text-ink tabular-nums">{submittedRef}</strong>
        </p>
        <p className="mx-auto mt-2 max-w-md text-xs leading-relaxed text-stone">
          Notice: This is a frontend demonstration. Your enquiry has been saved to local browser state (visible in the Admin Enquiries demo view), and no actual lead was transmitted.
        </p>
        <div className="mt-6 flex justify-center">
          <Button
            variant="outline"
            tone="light"
            icon={<RotateCcw className="h-4 w-4" />}
            onClick={() => {
              setSubmittedRef(null);
              reset();
            }}
          >
            Submit Another Demo Enquiry
          </Button>
        </div>
      </div>
    );
  }

  const inputCls =
    'w-full rounded-md border border-hairline bg-surface px-3.5 py-2.5 text-sm text-ink placeholder:text-stone/70 transition-colors focus:border-gold-dark focus:bg-white focus:outline-none';
  const labelCls =
    'mb-1.5 block font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-stone';
  const errCls = 'mt-1 text-xs text-red-700';

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="space-y-6 rounded-xl border border-hairline bg-white p-6 shadow-editorial sm:p-8"
    >
      <div className="rounded-md border border-gold/45 bg-amber-50/70 px-4 py-2.5 text-xs text-[#6B4E1A]">
        Frontend Demonstration Form — Submissions are stored locally in browser state; no real email or CRM lead is dispatched.
      </div>

      {/* Section 1: Contact details */}
      <fieldset className="space-y-4">
        <legend className="mb-2 border-b border-ink/10 pb-2 text-sm font-semibold text-ink w-full">
          1. Traveller Contact
        </legend>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="enq-name" className={labelCls}>
              Full Name *
            </label>
            <input
              id="enq-name"
              type="text"
              placeholder="e.g. Aarav Sundaram"
              className={inputCls}
              {...register('fullName')}
            />
            {errors.fullName && <p className={errCls}>{errors.fullName.message}</p>}
          </div>

          <div>
            <label htmlFor="enq-city" className={labelCls}>
              Your City *
            </label>
            <input
              id="enq-city"
              type="text"
              placeholder="e.g. Chennai"
              className={inputCls}
              {...register('city')}
            />
            {errors.city && <p className={errCls}>{errors.city.message}</p>}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="enq-email" className={labelCls}>
              Email Address *
            </label>
            <input
              id="enq-email"
              type="email"
              placeholder="you@example.com"
              className={inputCls}
              {...register('email')}
            />
            {errors.email && <p className={errCls}>{errors.email.message}</p>}
          </div>

          <div>
            <label htmlFor="enq-phone" className={labelCls}>
              Phone Number *
            </label>
            <div className="flex gap-2">
              <select
                aria-label="Country dial code"
                className="w-24 rounded-md border border-ink/16 bg-paper/60 px-2 py-2.5 text-sm text-ink tabular-nums"
                {...register('dialCode')}
              >
                {DIAL_CODES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              <input
                id="enq-phone"
                type="tel"
                placeholder="9840012345"
                className={`${inputCls} tabular-nums`}
                {...register('phone')}
              />
            </div>
            {errors.phone && <p className={errCls}>{errors.phone.message}</p>}
          </div>
        </div>

        <div className="space-y-3">
          <label className="inline-flex cursor-pointer items-center gap-2.5 text-xs text-ink/85">
            <input
              type="checkbox"
              className="h-4 w-4 accent-[#9E5A3E]"
              {...register('whatsappSame')}
            />
            <span>WhatsApp number is same as phone number</span>
          </label>

          {!whatsappSame && (
            <div>
              <label htmlFor="enq-whatsapp" className={labelCls}>
                WhatsApp Number *
              </label>
              <input
                id="enq-whatsapp"
                type="tel"
                placeholder="+91 9840012345"
                className={`${inputCls} tabular-nums`}
                {...register('whatsappNumber')}
              />
              {errors.whatsappNumber && <p className={errCls}>{errors.whatsappNumber.message}</p>}
            </div>
          )}
        </div>
      </fieldset>

      {/* Section 2: Trip outline */}
      <fieldset className="space-y-4">
        <legend className="mb-2 border-b border-ink/10 pb-2 text-sm font-semibold text-ink w-full">
          2. Trip Outline
        </legend>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="enq-dest" className={labelCls}>
              Destination *
            </label>
            <input
              id="enq-dest"
              type="text"
              placeholder="e.g. Switzerland, Kerala, Bali"
              className={inputCls}
              {...register('destination')}
            />
            {errors.destination && <p className={errCls}>{errors.destination.message}</p>}
          </div>

          <div>
            <label htmlFor="enq-date" className={labelCls}>
              Preferred Travel Date *
            </label>
            <input id="enq-date" type="date" className={`${inputCls} tabular-nums`} {...register('travelDate')} />
            {errors.travelDate && <p className={errCls}>{errors.travelDate.message}</p>}
            <label className="mt-2 inline-flex cursor-pointer items-center gap-2 text-xs text-stone">
              <input
                type="checkbox"
                className="h-3.5 w-3.5 accent-[#9E5A3E]"
                {...register('flexibleDates')}
              />
              <span>Flexible dates (±3 days)</span>
            </label>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div>
            <label htmlFor="enq-adults" className={labelCls}>
              Adults *
            </label>
            <input
              id="enq-adults"
              type="number"
              min={1}
              max={50}
              className={`${inputCls} tabular-nums`}
              {...register('adults')}
            />
            {errors.adults && <p className={errCls}>{errors.adults.message}</p>}
          </div>

          <div>
            <label htmlFor="enq-children" className={labelCls}>
              Children
            </label>
            <input
              id="enq-children"
              type="number"
              min={0}
              max={30}
              className={`${inputCls} tabular-nums`}
              {...register('children')}
            />
            {errors.children && <p className={errCls}>{errors.children.message}</p>}
          </div>

          <div>
            <label htmlFor="enq-vtype" className={labelCls}>
              Vacation Type *
            </label>
            <select id="enq-vtype" className={inputCls} {...register('vacationType')}>
              {VACATION_TYPES.map((v) => (
                <option key={v} value={v}>
                  {v}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="enq-dep" className={labelCls}>
              Departure City *
            </label>
            <select id="enq-dep" className={inputCls} {...register('departureCity')}>
              {DEPARTURE_CITIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label htmlFor="enq-budget" className={labelCls}>
            Per-Person Budget *
          </label>
          <select id="enq-budget" className={inputCls} {...register('budget')}>
            {BUDGET_OPTIONS.map((b) => (
              <option key={b} value={b}>
                {b}
              </option>
            ))}
          </select>
        </div>
      </fieldset>

      {/* Section 3: Dietary, accessibility & consent */}
      <fieldset className="space-y-4">
        <legend className="mb-2 border-b border-ink/10 pb-2 text-sm font-semibold text-ink w-full">
          3. Dietary, Accessibility &amp; Consent
        </legend>

        <div>
          <label htmlFor="enq-notes" className={labelCls}>
            Special, Dietary or Accessibility Requirements
          </label>
          <textarea
            id="enq-notes"
            rows={3}
            placeholder="Jain/vegetarian meals, wheelchair access, step-free rooms, senior pacing, hotel preference..."
            className={inputCls}
            {...register('specialRequirements')}
          />
        </div>

        <div>
          <label className="flex cursor-pointer items-start gap-3 text-xs text-ink/85">
            <input
              type="checkbox"
              className="mt-0.5 h-4 w-4 shrink-0 accent-[#9E5A3E]"
              {...register('consent')}
            />
            <span>
              I consent to Zolo tours &amp; travels contacting me by phone, email, or WhatsApp regarding this demonstration trip enquiry. *
            </span>
          </label>
          {errors.consent && <p className={errCls}>{errors.consent.message}</p>}
        </div>
      </fieldset>

      <div className="flex flex-wrap items-center gap-3 pt-1">
        <Button type="submit" size="lg" loading={isSubmitting} icon={<Send className="h-4 w-4" />}>
          Submit Travel Enquiry (Demo)
        </Button>
        <Button type="button" variant="ghost" tone="light" onClick={() => reset()}>
          Reset Form
        </Button>
      </div>
    </form>
  );
};
