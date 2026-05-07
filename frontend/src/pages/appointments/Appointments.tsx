import { useState } from 'react'
import { motion } from 'framer-motion'
import { toast } from 'sonner'
import { useAppointments, useUpdateAppointment } from '@/hooks/useAppointments'
import { useAuth } from '@/context/AuthContext'
import PageHeader from '@/components/shared/PageHeader'
import StatusBadge from '@/components/shared/StatusBadge'
import EmptyState from '@/components/shared/EmptyState'
import { TableSkeleton } from '@/components/shared/LoadingState'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog'
import { Textarea } from '@/components/ui/textarea'
import { Calendar, Clock, FileText, Check, X, Loader2 } from 'lucide-react'
import { formatDate, formatTime, getInitials } from '@/lib/utils'
import { Link } from 'react-router-dom'
import type { Appointment } from '@/types'

export default function Appointments() {
  const { user } = useAuth()
  const [tab, setTab] = useState('all')
  const [cancelDialog, setCancelDialog] = useState<Appointment | null>(null)
  const [cancelReason, setCancelReason] = useState('')

  const statusFilter = tab === 'all' ? undefined : tab.toUpperCase()
  const { data, isLoading } = useAppointments({ status: statusFilter })
  const updateMutation = useUpdateAppointment()

  const appointments: Appointment[] = data?.data?.appointments || []

  const handleStatusUpdate = async (id: string, status: string) => {
    try {
      await updateMutation.mutateAsync({ id, status })
      toast.success(`Appointment ${status.toLowerCase()}`)
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to update')
    }
  }

  const handleCancel = async () => {
    if (!cancelDialog) return
    try {
      await updateMutation.mutateAsync({ id: cancelDialog.id, status: 'CANCELLED', cancelReason })
      toast.success('Appointment cancelled')
      setCancelDialog(null)
      setCancelReason('')
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to cancel')
    }
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <PageHeader
        title="Appointments"
        description="Manage your appointments"
        action={
          user?.role === 'PATIENT' ? (
            <Button asChild>
              <Link to="/appointments/book">
                <Calendar className="w-4 h-4 mr-2" /> Book Appointment
              </Link>
            </Button>
          ) : undefined
        }
      />

      <Tabs value={tab} onValueChange={setTab} className="mb-6">
        <TabsList>
          <TabsTrigger value="all">All</TabsTrigger>
          <TabsTrigger value="pending">Pending</TabsTrigger>
          <TabsTrigger value="confirmed">Confirmed</TabsTrigger>
          <TabsTrigger value="completed">Completed</TabsTrigger>
          <TabsTrigger value="cancelled">Cancelled</TabsTrigger>
        </TabsList>
      </Tabs>

      {isLoading ? (
        <TableSkeleton rows={5} />
      ) : appointments.length === 0 ? (
        <EmptyState
          title="No appointments found"
          description={
            user?.role === 'PATIENT'
              ? 'Book your first appointment to get started.'
              : 'No appointments match the current filter.'
          }
          action={
            user?.role === 'PATIENT' ? (
              <Button asChild>
                <Link to="/appointments/book">Book Now</Link>
              </Button>
            ) : undefined
          }
        />
      ) : (
        <div className="space-y-3">
          {appointments.map((apt, i) => {
            const other =
              user?.role === 'PATIENT' ? apt.doctor?.user : apt.patient?.user
            const deptName = apt.doctor?.department?.name
            return (
              <motion.div
                key={apt.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.03 }}
              >
                <Card className="hover:shadow-md transition-shadow">
                  <CardContent className="p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center gap-4">
                    <Avatar className="h-11 w-11">
                      <AvatarFallback>
                        {getInitials(other?.firstName || '', other?.lastName || '')}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0 space-y-1">
                      <p className="font-semibold">
                        {user?.role === 'PATIENT' ? 'Dr. ' : ''}
                        {other?.firstName} {other?.lastName}
                      </p>
                      {deptName && (
                        <p className="text-xs text-muted-foreground">{deptName}</p>
                      )}
                      <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5" /> {formatDate(apt.date)}
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5" /> {formatTime(apt.startTime)} -{' '}
                          {formatTime(apt.endTime)}
                        </span>
                        {apt.type && (
                          <span className="flex items-center gap-1">
                            <FileText className="w-3.5 h-3.5" /> {apt.type}
                          </span>
                        )}
                      </div>
                      {apt.reason && (
                        <p className="text-xs text-muted-foreground mt-1 italic">
                          &quot;{apt.reason}&quot;
                        </p>
                      )}
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <StatusBadge status={apt.status} />
                      {user?.role === 'DOCTOR' && apt.status === 'PENDING' && (
                        <>
                          <Button
                            size="sm"
                            variant="success"
                            onClick={() => handleStatusUpdate(apt.id, 'CONFIRMED')}
                            disabled={updateMutation.isPending}
                          >
                            <Check className="w-3.5 h-3.5 mr-1" /> Confirm
                          </Button>
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => setCancelDialog(apt)}
                            disabled={updateMutation.isPending}
                          >
                            <X className="w-3.5 h-3.5 mr-1" /> Reject
                          </Button>
                        </>
                      )}
                      {user?.role === 'DOCTOR' && apt.status === 'CONFIRMED' && (
                        <Button
                          size="sm"
                          onClick={() => handleStatusUpdate(apt.id, 'COMPLETED')}
                          disabled={updateMutation.isPending}
                        >
                          Complete
                        </Button>
                      )}
                      {user?.role === 'PATIENT' &&
                        ['PENDING', 'CONFIRMED'].includes(apt.status) && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => setCancelDialog(apt)}
                          >
                            Cancel
                          </Button>
                        )}
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            )
          })}
        </div>
      )}

      <Dialog open={!!cancelDialog} onOpenChange={() => setCancelDialog(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Cancel Appointment</DialogTitle>
            <DialogDescription>
              Are you sure you want to cancel this appointment?
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <Textarea
              placeholder="Reason for cancellation (optional)"
              value={cancelReason}
              onChange={(e) => setCancelReason(e.target.value)}
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCancelDialog(null)}>
              Keep Appointment
            </Button>
            <Button
              variant="destructive"
              onClick={handleCancel}
              disabled={updateMutation.isPending}
            >
              {updateMutation.isPending ? (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              ) : null}
              Cancel Appointment
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </motion.div>
  )
}
