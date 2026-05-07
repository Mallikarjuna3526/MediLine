import { useQuery } from '@tanstack/react-query'
import api from '@/lib/axios'

export function useDoctors(params?: { department?: string; specialization?: string; search?: string; page?: number; limit?: number }) {
  return useQuery({
    queryKey: ['doctors', params],
    queryFn: async () => {
      const { data } = await api.get('/doctors', { params })
      return data
    },
  })
}

export function useDoctorDetail(id: string) {
  return useQuery({
    queryKey: ['doctor', id],
    queryFn: async () => {
      const { data } = await api.get(`/doctors/${id}`)
      return data.data
    },
    enabled: !!id,
  })
}

export function useDoctorPatients(doctorId?: string) {
  return useQuery({
    queryKey: ['doctor-patients', doctorId],
    queryFn: async () => {
      const id = doctorId || 'me'
      const { data } = await api.get(`/doctors/${id}/patients`)
      return data.data
    },
    enabled: true,
  })
}

export function useMySchedule() {
  return useQuery({
    queryKey: ['my-schedule'],
    queryFn: async () => {
      const { data } = await api.get('/doctors/schedule/me')
      return data.data
    },
  })
}
