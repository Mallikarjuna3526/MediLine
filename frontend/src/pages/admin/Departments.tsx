import { useState } from 'react'
import { motion } from 'framer-motion'
import { toast } from 'sonner'
import { useDepartments, useCreateDepartment } from '@/hooks/useAdmin'
import PageHeader from '@/components/shared/PageHeader'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog'
import { Building2, Plus, Users, Loader2 } from 'lucide-react'
import type { Department } from '@/types'

export default function Departments() {
  const { data, isLoading } = useDepartments()
  const createMutation = useCreateDepartment()
  const [dialogOpen, setDialogOpen] = useState(false)
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const departments: Department[] = data?.departments || []

  const handleCreate = async () => {
    if (!name.trim()) return toast.error('Name is required')
    try {
      await createMutation.mutateAsync({ name, description })
      toast.success('Department created')
      setDialogOpen(false); setName(''); setDescription('')
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed')
    }
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <PageHeader title="Departments" description="Manage hospital departments" action={<Button onClick={() => setDialogOpen(true)}><Plus className="w-4 h-4 mr-2" />Add Department</Button>} />
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {departments.map((dept, i) => (
          <motion.div key={dept.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}>
            <Card className="hover:shadow-md transition-shadow">
              <CardContent className="p-5">
                <div className="flex items-start justify-between mb-3">
                  <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                    <Building2 className="w-5 h-5 text-primary" />
                  </div>
                  <Badge variant={dept.isActive ? 'success' : 'secondary'}>{dept.isActive ? 'Active' : 'Inactive'}</Badge>
                </div>
                <h3 className="font-semibold mb-1">{dept.name}</h3>
                {dept.description && <p className="text-sm text-muted-foreground mb-3">{dept.description}</p>}
                <div className="flex items-center gap-1 text-xs text-muted-foreground">
                  <Users className="w-3.5 h-3.5" />{dept._count?.doctors || 0} doctors
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Add Department</DialogTitle><DialogDescription>Create a new hospital department.</DialogDescription></DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2"><Label>Name</Label><Input value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Cardiology" /></div>
            <div className="space-y-2"><Label>Description</Label><Textarea value={description} onChange={e => setDescription(e.target.value)} placeholder="Department description" /></div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleCreate} disabled={createMutation.isPending}>{createMutation.isPending ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}Create</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </motion.div>
  )
}
