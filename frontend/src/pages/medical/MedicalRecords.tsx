import { useState } from 'react'
import { motion } from 'framer-motion'
import { useMedicalRecords } from '@/hooks/useMedicalRecords'
import PageHeader from '@/components/shared/PageHeader'
import EmptyState from '@/components/shared/EmptyState'
import { TableSkeleton } from '@/components/shared/LoadingState'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { FileText, Calendar, User } from 'lucide-react'
import { formatDate, getInitials, getRecordTypeLabel, getRecordTypeColor } from '@/lib/utils'
import { useAuth } from '@/context/AuthContext'
import type { MedicalRecord } from '@/types'

export default function MedicalRecords() {
  const { user } = useAuth()
  const [typeFilter, setTypeFilter] = useState('all')
  const params = typeFilter === 'all' ? {} : { type: typeFilter }
  const { data, isLoading } = useMedicalRecords(params)
  const records: MedicalRecord[] = data?.data?.records || []

  if (isLoading) return <><PageHeader title="Medical Records" /><TableSkeleton /></>

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <PageHeader title="Medical Records" description="Your health records and diagnoses" />
      <Tabs value={typeFilter} onValueChange={setTypeFilter} className="mb-6">
        <TabsList className="flex-wrap h-auto gap-1">
          <TabsTrigger value="all">All</TabsTrigger>
          <TabsTrigger value="DIAGNOSIS">Diagnosis</TabsTrigger>
          <TabsTrigger value="LAB_REPORT">Lab Reports</TabsTrigger>
          <TabsTrigger value="DOCTOR_NOTE">Doctor Notes</TabsTrigger>
          <TabsTrigger value="IMAGING">Imaging</TabsTrigger>
        </TabsList>
      </Tabs>

      {records.length === 0 ? (
        <EmptyState title="No medical records" description="Your medical records will appear here." icon={<FileText className="w-8 h-8 text-muted-foreground" />} />
      ) : (
        <div className="space-y-3">
          {records.map((rec, i) => {
            const doc = rec.doctor?.user
            return (
              <motion.div key={rec.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}>
                <Card>
                  <CardContent className="p-5">
                    <div className="flex items-start gap-4">
                      <Avatar className="h-10 w-10"><AvatarFallback className="text-xs">{getInitials(doc?.firstName || '', doc?.lastName || '')}</AvatarFallback></Avatar>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <p className="font-semibold">{rec.title}</p>
                          <Badge className={getRecordTypeColor(rec.type)}>{getRecordTypeLabel(rec.type)}</Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">Dr. {doc?.firstName} {doc?.lastName}</p>
                        {rec.diagnosis && <p className="text-sm mt-2"><span className="font-medium">Diagnosis:</span> {rec.diagnosis}</p>}
                        {rec.symptoms && <p className="text-sm"><span className="font-medium">Symptoms:</span> {rec.symptoms}</p>}
                        {rec.description && <p className="text-sm text-muted-foreground mt-1">{rec.description}</p>}
                        <p className="text-xs text-muted-foreground mt-2 flex items-center gap-1"><Calendar className="w-3 h-3" />{formatDate(rec.createdAt)}</p>
                      </div>
                    </div>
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
