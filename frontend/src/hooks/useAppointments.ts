import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import api from '@/lib/axios'
import type { Appointment, TimeSlot, DoctorSchedule } from '@/types'

export function useAppointments(params?: { status?: string; date?: string; page?: number; limit?: number }) {
  return useQuery({
    queryKey: ['appointments', params],
    queryFn: async () => {
      const { data } = await api.get('/appointments', { params })
      return data
    },
  })
}

export function useAppointmentSlots(doctorId: string, date: string) {
  return useQuery({
    queryKey: ['appointment-slots', doctorId, date],
    queryFn: async () => {
      const { data } = await api.get(`/appointments/slots/${doctorId}`, { params: { date } })
      return data.data as { slots: TimeSlot[]; schedule: DoctorSchedule }
    },
    enabled: !!doctorId && !!date,
  })
}

export function useCreateAppointment() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (appointmentData: Partial<Appointment>) => {
      const { data } = await api.post('/appointments', appointmentData)
      return data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['appointments'] })
      queryClient.invalidateQueries({ queryKey: ['dashboard'] })
    },
  })
}

export function useUpdateAppointment() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, ...updateData }: { id: string; status?: string; notes?: string; cancelReason?: string }) => {
      const { data } = await api.patch(`/appointments/${id}`, updateData)
      return data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['appointments'] })
      queryClient.invalidateQueries({ queryKey: ['dashboard'] })
    },
  })
}

export function useDeleteAppointment() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) => {
      const { data } = await api.delete(`/appointments/${id}`)
      return data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['appointments'] })
    },
  })
}
