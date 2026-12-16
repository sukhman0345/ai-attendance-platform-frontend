import { Bug, Lightbulb, MessageSquareText } from 'lucide-react'

export const CATEGORIES = [
  { value: 'bug', label: 'Bug report', icon: Bug, tone: 'danger' },
  { value: 'feature', label: 'Feature request', icon: Lightbulb, tone: 'info' },
  { value: 'general', label: 'General feedback', icon: MessageSquareText, tone: 'primary' },
]

export const STATUSES = [
  { value: 'new', label: 'New' },
  { value: 'under_review', label: 'Under review' },
  { value: 'in_progress', label: 'In progress' },
  { value: 'resolved', label: 'Resolved' },
  { value: 'rejected', label: 'Rejected' },
]
