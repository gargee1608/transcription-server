import {
  Activity,
  ArrowLeftRight,
  AudioLines,
  Braces,
  Cpu,
  Languages,
  FilePlus2,
  History,
  LayoutDashboard,
  ListOrdered,
  Settings,
  Shield,
  type LucideIcon,
} from 'lucide-react'

export type NavItem = {
  to: string
  label: string
  icon: LucideIcon
  end?: boolean
  section: string
  keywords: string
}

export const NAV: NavItem[] = [
  {
    to: '/',
    label: 'Dashboard',
    icon: LayoutDashboard,
    end: true,
    section: 'Overview',
    keywords: 'home status stats overview',
  },
  {
    to: '/transcription',
    label: 'Transcription',
    icon: AudioLines,
    section: 'Operations',
    keywords: 'upload audio transcribe translate',
  },
  {
    to: '/requests/new',
    label: 'New Translation Request',
    icon: FilePlus2,
    section: 'Operations',
    keywords: 'provider whisper elevenlabs private api automatic upload',
  },
  {
    to: '/requests',
    label: 'Request History',
    icon: History,
    end: true,
    section: 'Operations',
    keywords: 'history transcript translation requests session',
  },
  {
    to: '/queue',
    label: 'Processing Queue',
    icon: ListOrdered,
    section: 'Operations',
    keywords: 'jobs waiting failed retry cancel',
  },
  {
    to: '/models',
    label: 'AI Models',
    icon: Cpu,
    section: 'Configuration',
    keywords: 'faster-whisper tiny base small medium large-v3 gpu',
  },
  {
    to: '/languages',
    label: 'Language Management',
    icon: Languages,
    section: 'Configuration',
    keywords: 'hindi gujarati tamil english locale',
  },
  {
    to: '/translation',
    label: 'Translation Settings',
    icon: ArrowLeftRight,
    section: 'Configuration',
    keywords: 'source target side by side',
  },
  {
    to: '/monitoring',
    label: 'Server Monitoring',
    icon: Activity,
    section: 'System',
    keywords: 'cpu gpu ram memory health uptime',
  },
  {
    to: '/api',
    label: 'API Management',
    icon: Braces,
    section: 'System',
    keywords: 'endpoint key limits documentation',
  },
  {
    to: '/privacy',
    label: 'Privacy & Security',
    icon: Shield,
    section: 'System',
    keywords: 'storage logging cleanup retention',
  },
  {
    to: '/settings',
    label: 'Settings',
    icon: Settings,
    section: 'System',
    keywords: 'server name port concurrent preferences',
  },
]

export function titleForPath(pathname: string) {
  return NAV.find((item) => item.to === pathname)?.label ?? 'Canberra Transcription Server'
}
