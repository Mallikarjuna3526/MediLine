import { motion } from 'framer-motion'
import { useDoctorPatients } from '@/hooks/useDoctors'
import { useAuth } from '@/context/AuthContext'
import PageHeader from '@/components/shared/PageHeader'
import EmptyState from '@/components/shared/EmptyState'
import { Card, CardContent } from '@/components/ui/card'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Users, Calendar, FileText, Pill } from 'lucide-react'
import { getInitials } from '@/lib/utils'

export default function Patients() {
  const { user } = useAuth()
  const { data, isLoading } = useDoctorPatients(user?.doctor?.id)
  const patients = data?.patients || []

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <PageHeader title="My Patients" description={`${patients.length} patient${patients.length !== 1 ? 's' : ''}`} />
      {patients.length === 0 ? (
        <EmptyState title="No patients yet" description="Patients who book appointments with you will appear here." icon={<Users className="w-8 h-8 text-muted-foreground" />} />
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {patients.map((p: any, i: number) => (
            <motion.div key={p.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}>
              <Card className="hover:shadow-md transition-shadow">
                <CardContent className="p-5">
                  <div className="flex items-center gap-3 mb-3">
                    <Avatar className="h-11 w-11"><AvatarFallback>{getInitials(p.user?.firstName || '', p.user?.lastName || '')}</AvatarFallback></Avatar>
                    <div>
                      <p className="font-semibold">{p.user?.firstName} {p.user?.lastName}</p>
                      <p className="text-xs text-muted-foreground">{p.user?.email}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 text-xs">
                    <Badge variant="secondary" className="gap-1"><Calendar className="w-3 h-3" />{p._count?.appointments || 0} visits</Badge>
                    <Badge variant="secondary" className="gap-1"><FileText className="w-3 h-3" />{p._count?.medicalRecords || 0} records</Badge>
                    <Badge variant="secondary" className="gap-1"><Pill className="w-3 h-3" />{p._count?.prescriptions || 0} Rx</Badge>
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
