import { motion } from 'framer-motion'
import { usePrescriptions } from '@/hooks/useMedicalRecords'
import PageHeader from '@/components/shared/PageHeader'
import EmptyState from '@/components/shared/EmptyState'
import { TableSkeleton } from '@/components/shared/LoadingState'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Pill, Calendar } from 'lucide-react'
import { formatDate, getInitials, parseJSON } from '@/lib/utils'
import { useAuth } from '@/context/AuthContext'
import type { Prescription } from '@/types'

export default function Prescriptions() {
  const { user } = useAuth()
  const { data, isLoading } = usePrescriptions()
  const prescriptions: Prescription[] = data?.prescriptions || []

  if (isLoading) return <><PageHeader title="Prescriptions" /><TableSkeleton /></>

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <PageHeader title="Prescriptions" description="View your medication prescriptions" />
      {prescriptions.length === 0 ? (
        <EmptyState title="No prescriptions" description="Your prescriptions will appear here." icon={<Pill className="w-8 h-8 text-muted-foreground" />} />
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          {prescriptions.map((rx, i) => {
            const doc = rx.doctor?.user
            const meds = parseJSON<{ name: string; dosage: string; frequency: string }[]>(rx.medications, [])
            const medsDisplay = Array.isArray(meds) ? meds : [{ name: rx.medications, dosage: '', frequency: '' }]
            return (
              <motion.div key={rx.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
                <Card>
                  <CardContent className="p-5 space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <Avatar className="h-9 w-9"><AvatarFallback className="text-xs">{getInitials(doc?.firstName || '', doc?.lastName || '')}</AvatarFallback></Avatar>
                        <div>
                          <p className="text-sm font-semibold">Dr. {doc?.firstName} {doc?.lastName}</p>
                          <p className="text-xs text-muted-foreground flex items-center gap-1"><Calendar className="w-3 h-3" />{formatDate(rx.createdAt)}</p>
                        </div>
                      </div>
                      <Badge variant={rx.isActive ? 'success' : 'secondary'}>{rx.isActive ? 'Active' : 'Expired'}</Badge>
                    </div>
                    <div className="space-y-2">
                      {medsDisplay.map((med, j) => (
                        <div key={j} className="flex items-start gap-2 p-2 rounded-md bg-muted/50">
                          <Pill className="w-4 h-4 text-primary mt-0.5 shrink-0" />
                          <div>
                            <p className="text-sm font-medium">{med.name}</p>
                            {med.dosage && <p className="text-xs text-muted-foreground">{med.dosage} · {med.frequency}</p>}
                          </div>
                        </div>
                      ))}
                    </div>
                    {rx.instructions && <p className="text-xs text-muted-foreground border-t pt-2">{rx.instructions}</p>}
                  </CardContent>
                </Card>
              </motion.div>
            )
          })}
        </div>
      )}
    </motion.div>
  )
}
