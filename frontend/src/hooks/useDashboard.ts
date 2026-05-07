import { useQuery } from '@tanstack/react-query'
import api from '@/lib/axios'

export function useDashboardStats() {
  return useQuery({
    queryKey: ['dashboard', 'stats'],
    queryFn: async () => {
      const { data } = await api.get('/dashboard/stats')
      return data.data
    },
  })
}

export function useRecentAppointments() {
  return useQuery({
    queryKey: ['dashboard', 'recent-appointments'],
    queryFn: async () => {
      const { data } = await api.get('/dashboard/recent-appointments')
      return data.data
    },
  })
}

export function useChartData() {
  return useQuery({
    queryKey: ['dashboard', 'chart-data'],
    queryFn: async () => {
      const { data } = await api.get('/dashboard/chart-data')
      return data.data
    },
  })
}
