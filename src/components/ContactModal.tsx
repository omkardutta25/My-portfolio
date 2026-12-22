import { FormEvent, useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Check, Copy, MessageCircle, Send, X } from 'lucide-react';
import { COMPANY_CONFIG, EXECUTIVE_PROFILE, SOCIAL_LINKS } from '../data/portfolioData';

interface ContactModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type FocusOption =
  | 'Margin Audit / CFO'
  | 'Paid Ads & Q-Com'
  | 'Web / ERP & SEO'
  | 'Full-Stack Growth';

const FOCUS_OPTIONS: FocusOption[] = [
  'Margin Audit / CFO',
  'Paid Ads & Q-Com',
  'Web / ERP & SEO',
  'Full-Stack Growth',
];

export function ContactModal({ isOpen, onClose }: ContactModalProps) {
  const [copiedTarget, setCopiedTarget] = useState<'whatsapp' | 'email' | null>(null);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [focus, setFocus] = useState<FocusOption>('Margin Audit / CFO');
  const [message, setMessage] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const closeBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    closeBtnRef.current?.focus();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const copyText = async (value: string, target: 'whatsapp' | 'email') => {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = value;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    setCopiedTarget(target);
    window.setTimeout(() => setCopiedTarget(null), 2400);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedMessage = message.trim();

    if (!trimmedName || !trimmedEmail || !trimmedMessage) {
      setFormError('Please enter your name, work email, and brief context.');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(trimmedEmail)) {
      setFormError('Please enter a valid email address.');
      return;
    }

    setFormError(null);
    setSubmitted(true);
  };

  const handleReset = () => {
    setName('');
    setEmail('');
    setMessage('');
    setFormError(null);
    setSubmitted(false);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="contact-modal-title"
    >
      <div
        className="fixed inset-0 bg-black/80 transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="pb-safe relative z-10 max-h-[92dvh] w-full max-w-[580px] overflow-y-auto rounded-t-3xl border border-white/10 bg-[#111114]/98 p-6 text-white shadow-2xl sm:rounded-2xl sm:p-8">
        <div
          aria-hidden="true"
          className="mx-auto mb-5 h-1.5 w-10 rounded-full bg-white/20 sm:hidden"
        />

        <div className="flex items-start justify-between gap-4">
          <div>
            <h2
              id="contact-modal-title"
              className="text-2xl font-bold tracking-[-0.03em] text-white"
            >
              Start a conversation
            </h2>
            <p className="mt-1.5 text-sm text-[#A1A1AA]">
              Direct contact with {EXECUTIVE_PROFILE.name}, {EXECUTIVE_PROFILE.shortTitle} at{' '}
              {COMPANY_CONFIG.shortName}.
            </p>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Close contact dialog"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/10 text-[#A1A1AA] transition-colors hover:border-white/25 hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Direct WhatsApp + Email Strip */}
        <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          <div className="flex items-center justify-between gap-2 rounded-xl border border-[#A78BFA]/25 bg-[#A78BFA]/[0.07] px-3.5 py-3">
            <div className="min-w-0">
              <span className="block text-[11px] font-medium text-[#A78BFA]">WhatsApp Direct</span>
              <a
                href={SOCIAL_LINKS.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="font-mono text-xs font-semibold text-white hover:text-[#C4B5FD] transition-colors truncate block mt-0.5"
              >
                {SOCIAL_LINKS.whatsappDisplay}
              </a>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => copyText(SOCIAL_LINKS.whatsappNumber, 'whatsapp')}
                aria-label="Copy WhatsApp number"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 bg-black/30 text-white hover:bg-white/10 cursor-pointer"
              >
                {copiedTarget === 'whatsapp' ? (
                  <Check className="h-3.5 w-3.5 text-[#A78BFA]" aria-hidden="true" />
                ) : (
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                )}
              </button>
              <a
                href={SOCIAL_LINKS.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Open WhatsApp chat"
                className="flex h-9 items-center gap-1 rounded-lg bg-[#A78BFA] px-2.5 text-xs font-semibold text-[#09090B] hover:opacity-90 whitespace-nowrap"
              >
                <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Chat</span>
              </a>
            </div>
          </div>

          <div className="flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-3">
            <div className="min-w-0">
              <span className="block text-[11px] text-[#A1A1AA]">Studio Email</span>
              <a
                href={`mailto:${EXECUTIVE_PROFILE.email}`}
                className="font-mono text-xs text-white hover:text-[#38BDF8] transition-colors truncate block mt-0.5"
              >
                {EXECUTIVE_PROFILE.email}
              </a>
            </div>
            <button
              type="button"
              onClick={() => copyText(EXECUTIVE_PROFILE.email, 'email')}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-white/15 bg-white/[0.06] px-2.5 text-xs font-medium text-white transition-colors hover:bg-white/[0.12] whitespace-nowrap shrink-0 cursor-pointer"
            >
              {copiedTarget === 'email' ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[#A78BFA]" aria-hidden="true" />
                  <span className="text-[#A78BFA]">Copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Copy</span>
                </>
              )}
            </button>
          </div>
        </div>

        <div role="status" aria-live="polite" className="sr-only">
          {copiedTarget === 'whatsapp'
            ? `Copied WhatsApp number ${SOCIAL_LINKS.whatsappNumber}`
            : copiedTarget === 'email'
              ? `Copied ${EXECUTIVE_PROFILE.email}`
              : ''}
        </div>

        {submitted ? (
          <div className="mt-6 rounded-xl border border-[#A78BFA]/30 bg-[#A78BFA]/10 p-5">
            <p className="text-base font-semibold text-white">Note prepared</p>
            <p className="mt-1 text-sm text-[#D4D4D8]">
              Thanks, {name.trim()}. Your {focus} note is captured locally in this preview — for a
              confirmed booking, use the{' '}
              <a
                href={COMPANY_CONFIG.links.contact}
                target="_blank"
                rel="noopener noreferrer"
                className="underline text-[#C4B5FD]"
              >
                Desi Muchads contact page
              </a>{' '}
              or WhatsApp above.
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleReset}
                className="min-h-[44px] rounded-lg border border-white/15 px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-white/10 cursor-pointer"
              >
                Write another note
              </button>
              <button
                type="button"
                onClick={onClose}
                className="min-h-[44px] rounded-lg bg-white px-5 py-2 text-xs font-semibold text-[#09090B] transition-opacity hover:opacity-90 cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
            <div>
              <span className="block text-xs font-medium text-[#A1A1AA] mb-2">
                Primary Focus
              </span>
              <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
                {FOCUS_OPTIONS.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setFocus(opt)}
                    aria-pressed={focus === opt}
                    className={`min-h-[40px] rounded-lg border px-2 py-2 text-[11px] font-medium transition-colors cursor-pointer ${
                      focus === opt
                        ? 'border-white bg-white text-[#09090B]'
                        : 'border-white/10 bg-white/[0.03] text-[#A1A1AA] hover:text-white'
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              <div>
                <label htmlFor="contact-name" className="block text-xs font-medium text-[#A1A1AA] mb-1.5">
                  Name
                </label>
                <input
                  id="contact-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (formError) setFormError(null);
                  }}
                  placeholder="Your name"
                  className="min-h-[44px] w-full rounded-lg border border-white/10 bg-black/40 px-3.5 py-2.5 text-base sm:text-sm text-white placeholder:text-[#52525B] focus:border-[#38BDF8] focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="contact-email" className="block text-xs font-medium text-[#A1A1AA] mb-1.5">
                  Work Email
                </label>
                <input
                  id="contact-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (formError) setFormError(null);
                  }}
                  placeholder="you@company.com"
                  className="min-h-[44px] w-full rounded-lg border border-white/10 bg-black/40 px-3.5 py-2.5 text-base sm:text-sm text-white placeholder:text-[#52525B] focus:border-[#38BDF8] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label htmlFor="contact-message" className="block text-xs font-medium text-[#A1A1AA] mb-1.5">
                Business Context &amp; Goals
              </label>
              <textarea
                id="contact-message"
                rows={3}
                required
                value={message}
                onChange={(e) => {
                  setMessage(e.target.value);
                  if (formError) setFormError(null);
                }}
                placeholder="Share your brand, current challenge, or audit priority..."
                className="w-full resize-none rounded-lg border border-white/10 bg-black/40 px-3.5 py-2.5 text-base sm:text-sm text-white placeholder:text-[#52525B] focus:border-[#38BDF8] focus:outline-none"
              />
            </div>

            {formError && (
              <p role="alert" className="text-xs font-medium text-[#FB7185]">
                {formError}
              </p>
            )}

            <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
              <a
                href={COMPANY_CONFIG.links.contact}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[36px] items-center gap-1 text-xs text-[#A1A1AA] hover:text-white transition-colors"
              >
                <span>Official Studio Intake</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
              <button
                type="submit"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-white px-6 py-2.5 text-sm font-semibold text-[#09090B] transition-transform duration-200 hover:-translate-y-0.5 active:-translate-y-0.5 whitespace-nowrap cursor-pointer"
              >
                <span>Send Note</span>
                <Send className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
