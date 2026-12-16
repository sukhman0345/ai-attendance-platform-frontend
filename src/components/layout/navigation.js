import {
  Award, CalendarCheck, CalendarDays, ChartColumn, ClipboardList, LayoutDashboard, MailWarning, MessageSquareText, School,
  Settings, UserRound, Users, Wallet,
} from 'lucide-react'

export const NAV_SECTIONS = [
  { items: [{ to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true }] },
  {
    label: 'People',
    items: [
      { to: '/students', label: 'Students', icon: Users },
      { to: '/teachers', label: 'Teachers', icon: UserRound },
    ],
  },
  {
    label: 'Academics',
    items: [
      { to: '/classes', label: 'Classes', icon: School },
      { to: '/timetable', label: 'Timetable', icon: CalendarDays },
      { to: '/examinations', label: 'Examinations', icon: ClipboardList },
      { to: '/results', label: 'Results', icon: Award },
    ],
  },
  {
    label: 'Operations',
    items: [
      { to: '/attendance', label: 'Attendance', icon: CalendarCheck, end: true },
      { to: '/attendance/warnings', label: 'Parent warnings', icon: MailWarning },
      { to: '/fees', label: 'Fees & Payments', icon: Wallet },
      { to: '/reports', label: 'Reports', icon: ChartColumn },
      { to: '/feedback', label: 'Feedback', icon: MessageSquareText, adminOnly: true },
    ],
  },
]

export const SETTINGS_ITEM = { to: '/settings', label: 'Settings', icon: Settings }
