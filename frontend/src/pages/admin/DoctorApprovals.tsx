import { motion } from 'framer-motion'
import { toast } from 'sonner'
import { useDoctorApprovals, useApproveDoctorMutation } from '@/hooks/useAdmin'
import PageHeader from '@/components/shared/PageHeader'
import EmptyState from '@/components/shared/EmptyState'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { ShieldCheck, Check, X, Briefcase, GraduationCap, Clock } from 'lucide-react'
import { formatDate, getInitials } from '@/lib/utils'

export default function DoctorApprovals() {
  const { data, isLoading } = useDoctorApprovals()
  const approveMutation = useApproveDoctorMutation()
  const doctors = data?.doctors || []

  const handleAction = async (id: string, status: 'APPROVED' | 'SUSPENDED') => {
    try {
      await approveMutation.mutateAsync({ id, status })
      toast.success(`Doctor ${status.toLowerCase()}`)
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed')
    }
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <PageHeader title="Doctor Approvals" description={`${doctors.length} pending approval${doctors.length !== 1 ? 's' : ''}`} />
      {doctors.length === 0 ? (
        <EmptyState title="No pending approvals" description="All doctor registrations have been reviewed." icon={<ShieldCheck className="w-8 h-8 text-muted-foreground" />} />
      ) : (
        <div className="space-y-4">
          {doctors.map((doc: any, i: number) => (
            <motion.div key={doc.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
              <Card>
                <CardContent className="p-5">
                  <div className="flex flex-col sm:flex-row items-start gap-4">
                    <Avatar className="h-12 w-12"><AvatarFallback>{getInitials(doc.user?.firstName, doc.user?.lastName)}</AvatarFallback></Avatar>
                    <div className="flex-1 space-y-2">
                      <div>
                        <p className="font-semibold text-lg">Dr. {doc.user?.firstName} {doc.user?.lastName}</p>
                        <p className="text-sm text-muted-foreground">{doc.user?.email}</p>
                      </div>
                      <div className="flex flex-wrap gap-3 text-sm text-muted-foreground">
                        <span className="flex items-center gap-1"><Briefcase className="w-4 h-4" />{doc.specialization}</span>
                        <span className="flex items-center gap-1"><GraduationCap className="w-4 h-4" />{doc.qualification}</span>
                        <span className="flex items-center gap-1"><Clock className="w-4 h-4" />{doc.experience} yrs</span>
                      </div>
                      <p className="text-xs text-muted-foreground">License: {doc.licenseNumber} · Applied: {formatDate(doc.createdAt)}</p>
                      {doc.department?.name && <Badge variant="secondary">{doc.department.name}</Badge>}
                    </div>
                    <div className="flex gap-2 shrink-0">
                      <Button variant="success" onClick={() => handleAction(doc.id, 'APPROVED')} disabled={approveMutation.isPending}>
                        <Check className="w-4 h-4 mr-1" />Approve
                      </Button>
                      <Button variant="destructive" onClick={() => handleAction(doc.id, 'SUSPENDED')} disabled={approveMutation.isPending}>
                        <X className="w-4 h-4 mr-1" />Reject
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      )}
    </motion.div>
  )
}
