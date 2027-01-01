import type { SVGProps } from 'react';
import { CreditCard } from 'lucide-react';

interface LogoProps {
  className?: string;
}

export function VisaLogo({
  variant = 'color',
  className = 'h-4 w-auto',
}: LogoProps & { variant?: 'color' | 'light' }) {
  const fill = variant === 'light' ? '#F7F4EE' : '#1434CB';
  return (
    <svg
      viewBox="0 0 64 20"
      fill="none"
      className={className}
      role="img"
      aria-label="Visa"
    >
      <path
        d="M27.3 19.2h-4.6l2.9-18h4.6l-2.9 18ZM18.9 1.2l-4.4 12.4-.5-2.5L12.4 3c-.2-1-.9-1.8-2.2-1.8H2.4l-.1.6c1.9.5 3.6 1.2 4.8 2l4 15.4h4.8l7.3-18h-4.3ZM54.6 19.2h4.2L55.1 1.2h-3.6c-1.6 0-2.5.9-3 2l-6.6 16h4.8l1-2.6h5.8l.5 2.6Zm-5.1-6.2 2.4-6.6 1.4 6.6h-3.8ZM43.8 5.4l.7-3.8c-1.2-.5-2.8-.9-4.5-.9-4.8 0-8.1 2.5-8.1 6.1 0 2.7 2.4 4.1 4.2 5 1.9.9 2.5 1.5 2.5 2.3 0 1.2-1.5 1.8-2.9 1.8-2 0-3.1-.3-4.8-1l-.7-.3-.7 4.2c1.2.5 3.4 1 5.6 1 5.1 0 8.4-2.5 8.4-6.3 0-2.1-1.3-3.7-4-5-1.7-.9-2.7-1.4-2.7-2.3 0-.8.9-1.6 2.8-1.6 1.6 0 2.7.3 3.5.7l.7.1Z"
        fill={fill}
      />
    </svg>
  );
}

export function MastercardMark({ className = 'h-5 w-auto' }: LogoProps) {
  return (
    <svg
      viewBox="0 0 38 24"
      fill="none"
      className={className}
      role="img"
      aria-label="Mastercard"
    >
      <circle cx="14" cy="12" r="9.5" fill="#EB001B" />
      <circle cx="24" cy="12" r="9.5" fill="#F79E1B" />
      <path
        d="M19 4.28a9.48 9.48 0 0 0-3.44 7.72A9.48 9.48 0 0 0 19 19.72a9.48 9.48 0 0 0 3.44-7.72A9.48 9.48 0 0 0 19 4.28Z"
        fill="#FF5F00"
      />
    </svg>
  );
}

export function AmexLogo({ className = 'h-5 w-auto' }: LogoProps) {
  return (
    <svg
      viewBox="0 0 42 26"
      fill="none"
      className={className}
      role="img"
      aria-label="American Express"
    >
      <rect width="42" height="26" rx="4" fill="#006FCF" />
      <text
        x="21"
        y="16.5"
        textAnchor="middle"
        fill="#FFFFFF"
        fontSize="8.8"
        fontWeight="800"
        fontFamily="Plus Jakarta Sans, -apple-system, sans-serif"
        letterSpacing="0.06em"
      >
        AMEX
      </text>
    </svg>
  );
}

export function PayPalMonogram({ className = 'h-4 w-auto' }: LogoProps) {
  return (
    <svg
      viewBox="0 0 24 28"
      fill="none"
      className={className}
      role="img"
      aria-label="PayPal"
    >
      <path
        d="M19.8 6.4c.5 3.1-.3 5.2-2.2 7.1-1.9 1.9-4.5 2.5-7.6 2.5H8.5l-1.4 8.6a.9.9 0 0 1-.9.8H2.2a.7.7 0 0 1-.7-.8L4.9 3.1a1.2 1.2 0 0 1 1.2-1h7.7c3.1 0 5.5 1.3 6 4.3Z"
        fill="#003087"
      />
      <path
        d="M21.4 9.7c.4 2.7-.4 4.8-2.2 6.6-1.8 1.8-4.4 2.5-7.5 2.5h-1.4l-1.2 7.5a.8.8 0 0 1-.8.7H5.1a.6.6 0 0 1-.6-.7l.6-3.7 1.3-8.1c.1-.5.6-.9 1.1-.9h1.6c3.1 0 5.7-.7 7.6-2.5 1.9-1.9 2.7-4 2.2-7.1a6.2 6.2 0 0 1 2.5 5.7Z"
        fill="#0070BA"
        fillOpacity="0.95"
      />
      <path
        d="M8.5 16h1.5c3.1 0 5.7-.6 7.6-2.5 1.4-1.4 2.2-3 2.3-5.1-.5-.3-1.2-.5-1.9-.6-2.5-.3-5.4-.1-7.4-.1-.6 0-1.1.4-1.2 1L7.3 18.8l1.2-2.8Z"
        fill="#009CDE"
        fillOpacity="0.35"
      />
    </svg>
  );
}

export function PayPalWordmark({ className = 'h-5 w-auto' }: LogoProps) {
  return (
    <span className={`inline-flex items-center gap-1.5 ${className}`}>
      <PayPalMonogram className="h-[1.05em] w-auto shrink-0" />
      <span className="font-sans text-[1em] font-extrabold italic leading-none tracking-tight">
        <span className="text-[#003087]">Pay</span>
        <span className="text-[#0079C1]">Pal</span>
      </span>
    </span>
  );
}

export function AppleMark({ className = 'h-4 w-auto' }: LogoProps) {
  return (
    <svg
      viewBox="0 0 18 22"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M14.7 11.6c0-2.4 2-3.5 2.1-3.6-1.1-1.7-2.9-1.9-3.6-1.9-1.5-.2-3 .9-3.7.9-.8 0-2-.9-3.2-.8-1.6 0-3.1 1-4 2.5-1.7 3-.4 7.4 1.2 9.8.8 1.2 1.8 2.5 3.1 2.4 1.2 0 1.7-.8 3.2-.8 1.5 0 1.9.8 3.2.8 1.3 0 2.2-1.2 3-2.4.9-1.4 1.3-2.7 1.3-2.8-.1 0-2.6-1-2.6-4.1ZM12.2 4.5c.7-.8 1.1-2 1-3.2-1 0-2.2.7-2.9 1.5-.6.7-1.2 1.9-1 3 1.1.1 2.2-.5 2.9-1.3Z" />
    </svg>
  );
}

export function ApplePayLogo({ className = 'text-base' }: LogoProps) {
  return (
    <span
      className={`inline-flex items-center gap-1 font-sans font-semibold leading-none tracking-tight ${className}`}
      aria-label="Apple Pay"
    >
      <AppleMark className="h-[1em] w-auto -mt-[0.1em]" />
      <span>Pay</span>
    </span>
  );
}

export function GoogleGMark({ className = 'h-4 w-4' }: LogoProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09Z"
        fill="#4285F4"
      />
      <path
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23Z"
        fill="#34A853"
      />
      <path
        d="M5.84 14.09a6.97 6.97 0 0 1 0-4.18V7.07H2.18a11 11 0 0 0 0 9.86l3.66-2.84Z"
        fill="#FBBC05"
      />
      <path
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84C6.71 7.31 9.14 5.38 12 5.38Z"
        fill="#EA4335"
      />
    </svg>
  );
}

export function GooglePayLogo({ className = 'text-base' }: LogoProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 font-sans font-semibold leading-none tracking-tight text-[#3C4043] ${className}`}
      aria-label="Google Pay"
    >
      <GoogleGMark className="h-[1em] w-[1em]" />
      <span>Pay</span>
    </span>
  );
}

export function CardChipIcon({ className = 'h-7 w-10' }: LogoProps) {
  return (
    <svg
      viewBox="0 0 42 30"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <rect
        x="1"
        y="1"
        width="40"
        height="28"
        rx="5"
        fill="url(#koraChipGrad)"
        stroke="#C8A575"
        strokeWidth="1"
        strokeOpacity="0.65"
      />
      <path
        d="M1 11h12m0-10v28m0-10H1m28-18v28m0-18h12m-12 8h12M13 15h16"
        stroke="#6B4D2B"
        strokeWidth="1"
        strokeOpacity="0.55"
      />
      <rect
        x="15"
        y="9"
        width="12"
        height="12"
        rx="2"
        stroke="#6B4D2B"
        strokeWidth="1"
        strokeOpacity="0.45"
      />
      <defs>
        <linearGradient
          id="koraChipGrad"
          x1="0"
          y1="0"
          x2="42"
          y2="30"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#DFC39A" />
          <stop offset="48%" stopColor="#B8905E" />
          <stop offset="100%" stopColor="#8E6A41" />
        </linearGradient>
      </defs>
    </svg>
  );
}

export function ContactlessIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.7}
      strokeLinecap="round"
      aria-hidden="true"
      {...props}
    >
      <path d="M8.5 14.8a4.2 4.2 0 0 0 0-5.6" />
      <path d="M11.6 17a7.8 7.8 0 0 0 0-10" />
      <path d="M14.7 19.3a11.4 11.4 0 0 0 0-14.6" />
    </svg>
  );
}

export function PaymentMethodBadge({
  paymentMethod,
  paymentLabel,
}: {
  paymentMethod: 'card' | 'paypal' | 'wallet';
  paymentLabel: string;
}) {
  const lower = paymentLabel.toLowerCase();

  if (paymentMethod === 'paypal' || lower.includes('paypal')) {
    return <PayPalMonogram className="h-4 w-auto shrink-0" />;
  }
  if (lower.includes('apple pay')) {
    return <ApplePayLogo className="text-[13px] text-[#1C1917] shrink-0" />;
  }
  if (lower.includes('google pay')) {
    return <GooglePayLogo className="text-[13px] shrink-0" />;
  }
  if (lower.includes('amex') || lower.includes('american express')) {
    return <AmexLogo className="h-4 w-auto shrink-0" />;
  }
  if (lower.includes('mastercard')) {
    return <MastercardMark className="h-4 w-auto shrink-0" />;
  }
  if (lower.includes('visa')) {
    return <VisaLogo variant="color" className="h-3 w-auto shrink-0" />;
  }
  return <CreditCard className="h-4 w-4 shrink-0 text-[#57534E]" strokeWidth={1.8} />;
}

