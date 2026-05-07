import { motion } from 'framer-motion'
import { useAuth } from '@/context/AuthContext'
import { useDashboardStats, useRecentAppointments, useChartData } from '@/hooks/useDashboard'
import StatCard from '@/components/shared/StatCard'
import StatusBadge from '@/components/shared/StatusBadge'
import { PageSkeleton } from '@/components/shared/LoadingState'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { Calendar, Clock, Pill, FileText, Users, Stethoscope, DollarSign, Activity, TrendingUp, ShieldCheck, Building2 } from 'lucide-react'
import { formatDate, formatTime, getInitials } from '@/lib/utils'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import type { Appointment } from '@/types'

export default function Dashboard() {
  const { user } = useAuth()
  const { data: statsData, isLoading: statsLoading } = useDashboardStats()
  const { data: recentData, isLoading: recentLoading } = useRecentAppointments()
  const { data: chartData } = useChartData()

  if (statsLoading) return <PageSkeleton />

  const stats = statsData?.stats || {}
  const appointments: Appointment[] = recentData?.appointments || []
  const chart = chartData?.chartData || []

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {user?.role === 'PATIENT' && (
          <>
            <StatCard title="Total Appointments" value={stats.totalAppointments || 0} icon={Calendar} color="teal" delay={0} />
            <StatCard title="Upcoming" value={stats.upcoming || 0} icon={Clock} color="blue" delay={0.05} />
            <StatCard title="Completed" value={stats.completed || 0} icon={Activity} color="emerald" delay={0.1} />
            <StatCard title="Active Prescriptions" value={stats.activePrescriptions || 0} icon={Pill} color="purple" delay={0.15} />
          </>
        )}
        {user?.role === 'DOCTOR' && (
          <>
            <StatCard title="Total Patients" value={stats.totalPatients || 0} icon={Users} color="teal" delay={0} />
            <StatCard title="Today's Appointments" value={stats.todayAppointments || 0} icon={Calendar} color="blue" delay={0.05} />
            <StatCard title="Pending Reviews" value={stats.pendingAppointments || 0} icon={Clock} color="orange" delay={0.1} />
            <StatCard title="Total Earnings" value={`$${(stats.totalEarnings || 0).toLocaleString()}`} icon={DollarSign} color="emerald" delay={0.15} />
          </>
        )}
        {user?.role === 'ADMIN' && (
          <>
            <StatCard title="Total Users" value={stats.totalUsers || 0} icon={Users} color="teal" delay={0} />
            <StatCard title="Total Doctors" value={stats.totalDoctors || 0} icon={Stethoscope} color="blue" delay={0.05} />
            <StatCard title="Pending Approvals" value={stats.pendingDoctors || 0} icon={ShieldCheck} color="orange" delay={0.1} />
            <StatCard title="Departments" value={stats.activeDepartments || 0} icon={Building2} color="purple" delay={0.15} />
          </>
        )}
      </div>

      <div className="grid lg:grid-cols-5 gap-6">
        {/* Chart */}
        <Card className="lg:col-span-3">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-base font-semibold">Appointment Trends</CardTitle>
            <TrendingUp className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {chart.length > 0 ? (
              <ResponsiveContainer width="100%" height={280}>
                <AreaChart data={chart} margin={{ top: 5, right: 5, left: -20, bottom: 5 }}>
                  <defs>
                    <linearGradient id="colorTotal" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#0d9488" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#0d9488" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="colorCompleted" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="month" tick={{ fontSize: 12 }} stroke="hsl(var(--muted-foreground))" />
                  <YAxis tick={{ fontSize: 12 }} stroke="hsl(var(--muted-foreground))" />
                  <Tooltip contentStyle={{ borderRadius: '8px', border: '1px solid hsl(var(--border))', background: 'hsl(var(--card))' }} />
                  <Area type="monotone" dataKey="total" stroke="#0d9488" fillOpacity={1} fill="url(#colorTotal)" strokeWidth={2} />
                  <Area type="monotone" dataKey="completed" stroke="#10b981" fillOpacity={1} fill="url(#colorCompleted)" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[280px] flex items-center justify-center text-sm text-muted-foreground">
                No chart data available yet.
              </div>
            )}
          </CardContent>
        </Card>

        {/* Recent Appointments */}
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-base font-semibold">Recent Appointments</CardTitle>
            <Link to="/appointments">
              <Button variant="ghost" size="sm" className="text-xs">View All</Button>
            </Link>
          </CardHeader>
          <CardContent className="space-y-3">
            {appointments.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-8">No appointments yet.</p>
            ) : (
              appointments.slice(0, 6).map((apt) => {
                const other = user?.role === 'PATIENT' ? apt.doctor?.user : apt.patient?.user
                return (
                  <div key={apt.id} className="flex items-center gap-3 p-2.5 rounded-lg hover:bg-muted/50 transition-colors">
                    <Avatar className="h-9 w-9">
                      <AvatarFallback className="text-xs">{getInitials(other?.firstName || '', other?.lastName || '')}</AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">
                        {user?.role === 'PATIENT' ? 'Dr. ' : ''}{other?.firstName} {other?.lastName}
                      </p>
                      <p className="text-xs text-muted-foreground">{formatDate(apt.date)} · {formatTime(apt.startTime)}</p>
                    </div>
                    <StatusBadge status={apt.status} />
                  </div>
                )
              })
            )}
          </CardContent>
        </Card>
      </div>
    </motion.div>
  )
}
