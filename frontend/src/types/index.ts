export type UserRole = 'PATIENT' | 'DOCTOR' | 'ADMIN'
export type Gender = 'MALE' | 'FEMALE' | 'OTHER'
export type AppointmentStatus = 'PENDING' | 'CONFIRMED' | 'COMPLETED' | 'CANCELLED' | 'NO_SHOW'
export type DoctorStatus = 'PENDING_APPROVAL' | 'APPROVED' | 'SUSPENDED'
export type RecordType = 'DIAGNOSIS' | 'LAB_REPORT' | 'PRESCRIPTION' | 'DOCTOR_NOTE' | 'IMAGING'
export type NotificationType = 'APPOINTMENT' | 'REMINDER' | 'SYSTEM' | 'APPROVAL'
export type DayOfWeek = 'MONDAY' | 'TUESDAY' | 'WEDNESDAY' | 'THURSDAY' | 'FRIDAY' | 'SATURDAY' | 'SUNDAY'

export interface User {
  id: string
  email: string
  firstName: string
  lastName: string
  phone?: string
  role: UserRole
  avatar?: string
  isActive: boolean
  lastLogin?: string
  createdAt: string
  patient?: Patient
  doctor?: Doctor
}

export interface Patient {
  id: string
  userId: string
  dateOfBirth?: string
  gender?: Gender
  bloodGroup?: string
  address?: string
  city?: string
  state?: string
  zipCode?: string
  emergencyName?: string
  emergencyPhone?: string
  allergies?: string
  conditions?: string
}

export interface Doctor {
  id: string
  userId: string
  specialization: string
  qualification: string
  experience: number
  licenseNumber: string
  bio?: string
  consultationFee: number
  status: DoctorStatus
  departmentId?: string
  department?: Department
  rating: number
  totalReviews: number
  user?: User
  schedules?: DoctorSchedule[]
  _count?: { appointments: number }
}

export interface Department {
  id: string
  name: string
  description?: string
  icon?: string
  isActive: boolean
  _count?: { doctors: number }
}

export interface DoctorSchedule {
  id: string
  doctorId: string
  dayOfWeek: DayOfWeek
  startTime: string
  endTime: string
  slotDuration: number
  isActive: boolean
}

export interface Appointment {
  id: string
  patientId: string
  doctorId: string
  date: string
  startTime: string
  endTime: string
  status: AppointmentStatus
  type: string
  reason?: string
  notes?: string
  cancelReason?: string
  createdAt: string
  patient?: { id: string; user?: Partial<User> }
  doctor?: { id: string; user?: Partial<User>; department?: { name: string } }
}

export interface TimeSlot {
  startTime: string
  endTime: string
  isBooked: boolean
}

export interface MedicalRecord {
  id: string
  patientId: string
  doctorId: string
  appointmentId?: string
  type: RecordType
  title: string
  description?: string
  diagnosis?: string
  symptoms?: string
  vitalSigns?: string
  attachments?: string
  isConfidential: boolean
  createdAt: string
  patient?: { id: string; user?: Partial<User> }
  doctor?: { id: string; user?: Partial<User>; department?: Department }
  appointment?: Partial<Appointment>
}

export interface Prescription {
  id: string
  patientId: string
  doctorId: string
  appointmentId?: string
  medications: string
  instructions?: string
  startDate: string
  endDate?: string
  isActive: boolean
  createdAt: string
  patient?: { id: string; user?: Partial<User> }
  doctor?: { id: string; user?: Partial<User> }
  appointment?: Partial<Appointment>
}

export interface Notification {
  id: string
  userId: string
  type: NotificationType
  title: string
  message: string
  isRead: boolean
  metadata?: string
  createdAt: string
}

export interface AuditLog {
  id: string
  userId: string
  action: string
  entity: string
  entityId?: string
  details?: string
  ipAddress?: string
  createdAt: string
  user?: Partial<User>
}

// API Response types
export interface ApiResponse<T> {
  success: boolean
  message: string
  data: T
  meta?: PaginationMeta
}

export interface PaginationMeta {
  total: number
  page: number
  limit: number
  pages: number
}

export interface AuthTokens {
  accessToken: string
  refreshToken: string
}

export interface LoginResponse {
  user: User
  accessToken: string
  refreshToken: string
}

export interface DashboardStats {
  // Patient stats
  totalAppointments?: number
  upcoming?: number
  completed?: number
  activePrescriptions?: number
  medicalRecords?: number
  // Doctor stats
  totalPatients?: number
  todayAppointments?: number
  pendingAppointments?: number
  completedAppointments?: number
  totalEarnings?: number
  // Admin stats
  totalUsers?: number
  totalDoctors?: number
  pendingDoctors?: number
  activeDepartments?: number
  totalPatients2?: number
}

export interface ChartDataPoint {
  month: string
  total: number
  completed: number
  cancelled: number
}
