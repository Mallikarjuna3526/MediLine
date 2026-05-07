import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import api from '@/lib/axios'

export function useMedicalRecords(params?: { type?: string; page?: number; limit?: number }) {
  return useQuery({
    queryKey: ['medical-records', params],
    queryFn: async () => {
      const { data } = await api.get('/medical-records', { params })
      return data
    },
  })
}

export function useMedicalRecordDetail(id: string) {
  return useQuery({
    queryKey: ['medical-record', id],
    queryFn: async () => {
      const { data } = await api.get(`/medical-records/${id}`)
      return data.data
    },
    enabled: !!id,
  })
}

export function useCreateMedicalRecord() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (recordData: Record<string, unknown>) => {
      const { data } = await api.post('/medical-records', recordData)
      return data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['medical-records'] })
    },
  })
}

export function usePrescriptions() {
  return useQuery({
    queryKey: ['prescriptions'],
    queryFn: async () => {
      const { data } = await api.get('/medical-records/prescriptions/list')
      return data.data
    },
  })
}

export function useCreatePrescription() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (prescriptionData: Record<string, unknown>) => {
      const { data } = await api.post('/medical-records/prescriptions', prescriptionData)
      return data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['prescriptions'] })
    },
  })
}
