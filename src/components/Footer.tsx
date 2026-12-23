import { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { COMPANY_CONFIG, EXECUTIVE_PROFILE, SOCIAL_LINKS } from '../data/portfolioData';

interface SocialCardConfig {
  id: 'instagram' | 'linkedin' | 'whatsapp';
  label: string;
  handle: string;
  href: string;
  ariaLabel: string;
  accentColor: string;
  hoverBorder: string;
  hoverBg: string;
}

const SOCIAL_CARDS: SocialCardConfig[] = [
  {
    id: 'linkedin',
    label: 'LinkedIn',
    handle: 'in/reodomkar',
    href: SOCIAL_LINKS.linkedin,
    ariaLabel: 'Connect with Omkar Dutta on LinkedIn',
    accentColor: '#38BDF8',
    hoverBorder: 'rgba(56, 189, 248, 0.45)',
    hoverBg: 'rgba(56, 189, 248, 0.06)',
  },
  {
    id: 'instagram',
    label: 'Instagram',
    handle: '@reodomkar',
    href: SOCIAL_LINKS.instagram,
    ariaLabel: 'Follow Omkar Dutta on Instagram',
    accentColor: '#FB7185',
    hoverBorder: 'rgba(251, 113, 133, 0.45)',
    hoverBg: 'rgba(251, 113, 133, 0.06)',
  },
  {
    id: 'whatsapp',
    label: 'WhatsApp',
    handle: SOCIAL_LINKS.whatsappDisplay,
    href: SOCIAL_LINKS.whatsappUrl,
    ariaLabel: `Chat with Omkar Dutta on WhatsApp at ${SOCIAL_LINKS.whatsappDisplay}`,
    accentColor: '#A78BFA',
    hoverBorder: 'rgba(167, 139, 250, 0.45)',
    hoverBg: 'rgba(167, 139, 250, 0.06)',
  },
];

function SocialPlatformIcon({ id }: { id: SocialCardConfig['id'] }) {
  switch (id) {
    case 'instagram':
      return (
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="2.5" y="2.5" width="19" height="19" rx="5" />
          <circle cx="12" cy="12" r="4.2" />
          <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
        </svg>
      );
    case 'linkedin':
      return (
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6z" />
          <rect x="2" y="9" width="4" height="12" />
          <circle cx="4" cy="4" r="2" />
        </svg>
      );
    case 'whatsapp':
      return (
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
        </svg>
      );
  }
}

function InteractiveSocialHandle({ profile }: { profile: SocialCardConfig }) {
  const [hover, setHover] = useState({ active: false, x: 50, y: 50 });

  const handlePointerMove = (e: React.PointerEvent<HTMLAnchorElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 100;
    const y = ((e.clientY - rect.top) / Math.max(1, rect.height)) * 100;
    setHover({ active: true, x, y });
  };

  return (
    <a
      href={profile.href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={profile.ariaLabel}
      onPointerMove={handlePointerMove}
      onPointerEnter={() => setHover((prev) => ({ ...prev, active: true }))}
      onPointerLeave={() => setHover((prev) => ({ ...prev, active: false }))}
      style={{
        borderColor: hover.active ? profile.hoverBorder : 'rgba(255, 255, 255, 0.09)',
        backgroundColor: hover.active ? profile.hoverBg : 'rgba(255, 255, 255, 0.02)',
      }}
      className="group relative flex min-h-[54px] items-center justify-between gap-3 overflow-hidden rounded-xl border px-4 py-3 text-white transition-all duration-250 ease-out hover:-translate-y-0.5 active:-translate-y-0.5"
    >
      <span
        aria-hidden="true"
        style={{
          background: `radial-gradient(140px circle at ${hover.x}% ${hover.y}%, ${profile.accentColor}29, transparent 70%)`,
          opacity: hover.active ? 1 : 0,
        }}
        className="pointer-events-none absolute inset-0 transition-opacity duration-200"
      />

      <span className="relative flex items-center gap-3 min-w-0">
        <span
          style={{ color: hover.active ? profile.accentColor : '#A1A1AA' }}
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/[0.04] transition-all duration-200 group-hover:scale-110"
        >
          <SocialPlatformIcon id={profile.id} />
        </span>
        <span className="min-w-0">
          <span className="block text-sm font-semibold leading-tight text-white">
            {profile.label}
          </span>
          <span className="mt-0.5 block truncate font-mono text-xs text-[#A1A1AA] transition-colors duration-200 group-hover:text-white">
            {profile.handle}
          </span>
        </span>
      </span>

      <ArrowUpRight
        style={{ color: hover.active ? profile.accentColor : '#71717A' }}
        className="relative h-4 w-4 shrink-0 transition-transform duration-200 group-hover:translate-x-[3px] group-hover:-translate-y-[3px]"
        aria-hidden="true"
      />
    </a>
  );
}

export function Footer() {
  return (
    <footer className="no-print pb-safe bg-transparent px-5 sm:px-6 pb-14 pt-6 text-[#A1A1AA]">
      <div className="mx-auto max-w-[980px] border-t border-white/[0.08] pt-10">
        {/* Interactive Social Media Handles Grid */}
        <nav
          aria-label="Social media handles"
          className="grid grid-cols-1 gap-3 sm:grid-cols-3"
        >
          {SOCIAL_CARDS.map((profile) => (
            <InteractiveSocialHandle key={profile.id} profile={profile} />
          ))}
        </nav>

        {/* Studio Affiliation, Direct Contact & Quick Links */}
        <div className="mt-8 flex flex-col gap-5 border-t border-white/[0.06] pt-6 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-1.5">
            <p className="text-sm font-medium text-white">
              Co-Founder of Desi Muchads
            </p>
            <p className="font-mono text-xs text-[#A1A1AA]">
              {COMPANY_CONFIG.locationLine}
            </p>
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono text-xs text-[#71717A]">
              {EXECUTIVE_PROFILE.directEmails.map((mail, idx) => (
                <span key={mail} className="inline-flex items-center gap-2.5">
                  {idx > 0 && <span aria-hidden="true">·</span>}
                  <a
                    href={`mailto:${mail}`}
                    className="hover:text-white transition-colors"
                  >
                    {mail}
                  </a>
                </span>
              ))}
              <span aria-hidden="true">·</span>
              <a
                href={SOCIAL_LINKS.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#A78BFA] transition-colors"
              >
                {EXECUTIVE_PROFILE.phoneDisplay}
              </a>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[#A1A1AA]">
            <a
              href={COMPANY_CONFIG.links.mainSite}
              target="_blank"
              rel="noopener noreferrer"
              className="link-underline hover:text-white transition-colors"
            >
              Desi Muchads
            </a>
            <a
              href={COMPANY_CONFIG.links.about}
              target="_blank"
              rel="noopener noreferrer"
              className="link-underline hover:text-white transition-colors"
            >
              About
            </a>
            <a
              href={COMPANY_CONFIG.links.services}
              target="_blank"
              rel="noopener noreferrer"
              className="link-underline hover:text-[#A78BFA] transition-colors"
            >
              Services
            </a>
            <a
              href={COMPANY_CONFIG.links.contact}
              target="_blank"
              rel="noopener noreferrer"
              className="link-underline hover:text-white transition-colors"
            >
              Contact
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
