import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatDate(date: string | Date): string {
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

export function formatDateTime(date: string | Date): string {
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function formatTime(time: string): string {
  const [h, m] = time.split(':')
  const hour = parseInt(h)
  const ampm = hour >= 12 ? 'PM' : 'AM'
  const displayHour = hour % 12 || 12
  return `${displayHour}:${m} ${ampm}`
}

export function getInitials(firstName: string, lastName: string): string {
  return `${firstName?.charAt(0) || ''}${lastName?.charAt(0) || ''}`.toUpperCase()
}

export function getStatusColor(status: string): string {
  const colors: Record<string, string> = {
    PENDING: 'bg-amber-100 text-amber-800 border-amber-200',
    CONFIRMED: 'bg-blue-100 text-blue-800 border-blue-200',
    COMPLETED: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    CANCELLED: 'bg-red-100 text-red-800 border-red-200',
    NO_SHOW: 'bg-gray-100 text-gray-800 border-gray-200',
    PENDING_APPROVAL: 'bg-orange-100 text-orange-800 border-orange-200',
    APPROVED: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    SUSPENDED: 'bg-red-100 text-red-800 border-red-200',
  }
  return colors[status] || 'bg-gray-100 text-gray-800 border-gray-200'
}

export function getDoctorStatusLabel(status: string): string {
  const labels: Record<string, string> = {
    PENDING_APPROVAL: 'Pending Approval',
    APPROVED: 'Approved',
    SUSPENDED: 'Suspended',
  }
  return labels[status] || status
}

export function getRecordTypeLabel(type: string): string {
  const labels: Record<string, string> = {
    DIAGNOSIS: 'Diagnosis',
    LAB_REPORT: 'Lab Report',
    PRESCRIPTION: 'Prescription',
    DOCTOR_NOTE: 'Doctor Note',
    IMAGING: 'Imaging',
  }
  return labels[type] || type
}

export function getRecordTypeColor(type: string): string {
  const colors: Record<string, string> = {
    DIAGNOSIS: 'bg-purple-100 text-purple-800',
    LAB_REPORT: 'bg-blue-100 text-blue-800',
    PRESCRIPTION: 'bg-teal-100 text-teal-800',
    DOCTOR_NOTE: 'bg-yellow-100 text-yellow-800',
    IMAGING: 'bg-pink-100 text-pink-800',
  }
  return colors[type] || 'bg-gray-100 text-gray-800'
}

export function truncate(str: string, length: number): string {
  if (str.length <= length) return str
  return str.substring(0, length) + '...'
}

export function parseJSON<T>(json: string | undefined | null, fallback: T): T {
  if (!json) return fallback
  try {
    return JSON.parse(json) as T
  } catch {
    return fallback
  }
}
