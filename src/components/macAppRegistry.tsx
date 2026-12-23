import type { ComponentType } from 'react';
import {
  Calculator,
  Calendar as CalendarIcon,
  FileText,
  Folder,
  Globe,
  LineChart,
  Mail,
  Settings,
  StickyNote,
  Terminal,
} from 'lucide-react';
import { MacAppId } from '../utils/macOsState';

export type MacAppIconComponent = ComponentType<{
  className?: string;
  'aria-hidden'?: boolean | 'true' | 'false';
}>;

export function DesiMuchadsLogoIcon({
  className = 'h-5 w-5',
  'aria-hidden': ariaHidden = true,
}: {
  className?: string;
  'aria-hidden'?: boolean | 'true' | 'false';
}) {
  return (
    <img
      src="/assets/aistudio/logo_no_bg_46299b13.png"
      alt=""
      aria-hidden={ariaHidden}
      draggable={false}
      className={`${className} pointer-events-none select-none object-contain scale-[1.9] brightness-110 contrast-115 drop-shadow-[0_1px_1.5px_rgba(0,0,0,0.65)]`}
    />
  );
}

export const MAC_APP_ICONS: Record<MacAppId, MacAppIconComponent> = {
  audit: DesiMuchadsLogoIcon,
  finance: LineChart,
  resume: FileText,
  calc: Calculator,
  finder: Folder,
  safari: Globe,
  calendar: CalendarIcon,
  notes: StickyNote,
  mail: Mail,
  terminal: Terminal,
  settings: Settings,
};

export const MAC_APP_ICON_COLORS: Record<MacAppId, string> = {
  audit: 'from-[#4C1D95] via-[#2E1065] to-[#111018]',
  finance: 'from-[#38BDF8] to-[#7C3AED]',
  resume: 'from-[#C084FC] to-[#9333EA]',
  calc: 'from-[#38BDF8] to-[#0284C7]',
  finder: 'from-[#C4B5FD] to-[#7C3AED]',
  safari: 'from-[#38BDF8] to-[#4F46E5]',
  calendar: 'from-[#FB7185] to-[#BE123C]',
  notes: 'from-[#FBBF24] to-[#D97706]',
  mail: 'from-[#FB7185] to-[#E11D48]',
  terminal: 'from-[#3F3F46] to-[#18181B]',
  settings: 'from-[#71717A] to-[#3F3F46]',
};
