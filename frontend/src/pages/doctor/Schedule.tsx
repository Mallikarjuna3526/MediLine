import { useState } from 'react'
import { motion } from 'framer-motion'
import { toast } from 'sonner'
import { useMySchedule } from '@/hooks/useDoctors'
import api from '@/lib/axios'
import PageHeader from '@/components/shared/PageHeader'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog'
import { Clock, Plus, Trash2, Loader2 } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { DoctorSchedule, DayOfWeek } from '@/types'
import { useQueryClient } from '@tanstack/react-query'

const DAYS: DayOfWeek[] = ['MONDAY','TUESDAY','WEDNESDAY','THURSDAY','FRIDAY','SATURDAY','SUNDAY']
const dayLabels: Record<string, string> = { MONDAY:'Mon', TUESDAY:'Tue', WEDNESDAY:'Wed', THURSDAY:'Thu', FRIDAY:'Fri', SATURDAY:'Sat', SUNDAY:'Sun' }

export default function Schedule() {
  const { data, isLoading } = useMySchedule()
  const queryClient = useQueryClient()
  const [dialogOpen, setDialogOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState({ dayOfWeek: '' as string, startTime: '09:00', endTime: '17:00', slotDuration: 30 })

  const schedules: DoctorSchedule[] = data?.schedules || []
  const scheduledDays = new Set(schedules.filter(s => s.isActive).map(s => s.dayOfWeek))

  const handleSave = async () => {
    if (!form.dayOfWeek) return toast.error('Select a day')
    setSaving(true)
    try {
      await api.post('/doctors/schedule', form)
      queryClient.invalidateQueries({ queryKey: ['my-schedule'] })
      toast.success('Schedule updated')
      setDialogOpen(false)
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed')
    } finally {
      setSaving(false)
    }
  }

  const handleRemove = async (day: string) => {
    try {
      await api.delete(`/doctors/schedule/${day}`)
      queryClient.invalidateQueries({ queryKey: ['my-schedule'] })
      toast.success('Schedule removed')
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed')
    }
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <PageHeader title="Schedule Management" description="Manage your weekly availability" action={<Button onClick={() => setDialogOpen(true)}><Plus className="w-4 h-4 mr-2" />Add Availability</Button>} />

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {DAYS.map(day => {
          const schedule = schedules.find(s => s.dayOfWeek === day && s.isActive)
          return (
            <Card key={day} className={cn(!schedule && 'opacity-50')}>
              <CardContent className="p-5">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-semibold">{day.charAt(0) + day.slice(1).toLowerCase()}</h3>
                  <Badge variant={schedule ? 'success' : 'secondary'}>{schedule ? 'Available' : 'Off'}</Badge>
                </div>
                {schedule ? (
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-sm"><Clock className="w-4 h-4 text-muted-foreground" />{schedule.startTime} - {schedule.endTime}</div>
                    <p className="text-xs text-muted-foreground">{schedule.slotDuration} min slots</p>
                    <Button size="sm" variant="outline" className="w-full mt-2 text-destructive" onClick={() => handleRemove(day)}>
                      <Trash2 className="w-3.5 h-3.5 mr-1" />Remove
                    </Button>
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">Not available</p>
                )}
              </CardContent>
            </Card>
          )
        })}
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Availability</DialogTitle>
            <DialogDescription>Set your available hours for a day of the week.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Day</Label>
              <Select value={form.dayOfWeek} onValueChange={(v) => setForm({ ...form, dayOfWeek: v })}>
                <SelectTrigger><SelectValue placeholder="Select day" /></SelectTrigger>
                <SelectContent>{DAYS.map(d => <SelectItem key={d} value={d}>{d.charAt(0) + d.slice(1).toLowerCase()}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2"><Label>Start Time</Label><Input type="time" value={form.startTime} onChange={e => setForm({ ...form, startTime: e.target.value })} /></div>
              <div className="space-y-2"><Label>End Time</Label><Input type="time" value={form.endTime} onChange={e => setForm({ ...form, endTime: e.target.value })} /></div>
            </div>
            <div className="space-y-2"><Label>Slot Duration (minutes)</Label><Input type="number" value={form.slotDuration} onChange={e => setForm({ ...form, slotDuration: parseInt(e.target.value) })} /></div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleSave} disabled={saving}>{saving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}Save</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </motion.div>
  )
}
