import {
  Calculator,
  Calendar as CalendarIcon,
  FileText,
  Folder,
  Globe,
  LineChart,
  Mail,
  Settings,
  Sparkles,
  StickyNote,
  Terminal,
} from 'lucide-react';
import { MacAppId } from '../utils/macOsState';

export const MAC_APP_ICONS: Record<MacAppId, typeof Sparkles> = {
  audit: Sparkles,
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
  audit: 'from-[#A78BFA] to-[#6D28D9]',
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
