import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { toast } from 'sonner'
import { useDoctors } from '@/hooks/useDoctors'
import { useAppointmentSlots, useCreateAppointment } from '@/hooks/useAppointments'
import PageHeader from '@/components/shared/PageHeader'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Search, Star, Clock, DollarSign, ArrowLeft, Loader2, Calendar, CheckCircle2 } from 'lucide-react'
import { formatTime, getInitials, cn } from '@/lib/utils'
import type { Doctor } from '@/types'

export default function BookAppointment() {
  const navigate = useNavigate()
  const [step, setStep] = useState(1)
  const [search, setSearch] = useState('')
  const [selectedDoctor, setSelectedDoctor] = useState<Doctor | null>(null)
  const [selectedDate, setSelectedDate] = useState('')
  const [selectedSlot, setSelectedSlot] = useState<{ startTime: string; endTime: string } | null>(null)
  const [reason, setReason] = useState('')

  const { data: doctorsData, isLoading: doctorsLoading } = useDoctors({ search })
  const { data: slotsData, isLoading: slotsLoading } = useAppointmentSlots(selectedDoctor?.id || '', selectedDate)
  const createMutation = useCreateAppointment()

  const doctors: Doctor[] = doctorsData?.data?.doctors || []
  const slots = slotsData?.slots || []

  const handleBook = async () => {
    if (!selectedDoctor || !selectedDate || !selectedSlot) return
    try {
      await createMutation.mutateAsync({
        doctorId: selectedDoctor.id,
        date: selectedDate,
        startTime: selectedSlot.startTime,
        endTime: selectedSlot.endTime,
        type: 'consultation',
        reason,
      })
      toast.success('Appointment booked successfully!')
      navigate('/appointments')
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Booking failed')
    }
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <PageHeader title="Book Appointment" description="Find a doctor and schedule your visit" action={step > 1 ? <Button variant="outline" onClick={() => setStep(step - 1)}><ArrowLeft className="w-4 h-4 mr-2" /> Back</Button> : undefined} />

      {/* Progress */}
      <div className="flex items-center gap-2 mb-6">
        {['Select Doctor', 'Choose Time', 'Confirm'].map((label, i) => (
          <div key={label} className="flex items-center gap-2">
            <div className={cn('w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium', i + 1 <= step ? 'bg-primary text-white' : 'bg-muted text-muted-foreground')}>
              {i + 1 < step ? <CheckCircle2 className="w-4 h-4" /> : i + 1}
            </div>
            <span className={cn('text-sm hidden sm:inline', i + 1 <= step ? 'font-medium' : 'text-muted-foreground')}>{label}</span>
            {i < 2 && <div className={cn('w-8 h-px', i + 1 < step ? 'bg-primary' : 'bg-border')} />}
          </div>
        ))}
      </div>

      {/* Step 1: Select Doctor */}
      {step === 1 && (
        <div className="space-y-4">
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input placeholder="Search doctors by name or specialization..." className="pl-10" value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <div className="grid md:grid-cols-2 gap-4">
            {doctors.map((doc) => (
              <Card key={doc.id} className={cn('cursor-pointer transition-all hover:shadow-md', selectedDoctor?.id === doc.id && 'ring-2 ring-primary')} onClick={() => { setSelectedDoctor(doc); setStep(2) }}>
                <CardContent className="p-5 flex items-start gap-4">
                  <Avatar className="h-12 w-12">
                    <AvatarFallback>{getInitials(doc.user?.firstName || '', doc.user?.lastName || '')}</AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <p className="font-semibold">Dr. {doc.user?.firstName} {doc.user?.lastName}</p>
                    <p className="text-sm text-muted-foreground">{doc.specialization}</p>
                    <p className="text-xs text-muted-foreground">{doc.qualification} · {doc.experience} yrs exp</p>
                    <div className="flex items-center gap-3 mt-2 text-xs">
                      <span className="flex items-center gap-1"><Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" /> {doc.rating}</span>
                      <span className="flex items-center gap-1"><DollarSign className="w-3.5 h-3.5" /> ${doc.consultationFee}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
          {doctors.length === 0 && !doctorsLoading && <p className="text-center text-muted-foreground py-8">No doctors found.</p>}
        </div>
      )}

      {/* Step 2: Choose Time */}
      {step === 2 && selectedDoctor && (
        <div className="space-y-4 max-w-2xl">
          <Card>
            <CardContent className="p-5">
              <p className="font-semibold">Dr. {selectedDoctor.user?.firstName} {selectedDoctor.user?.lastName}</p>
              <p className="text-sm text-muted-foreground">{selectedDoctor.specialization}</p>
            </CardContent>
          </Card>
          <div className="space-y-2">
            <label className="text-sm font-medium">Select Date</label>
            <Input type="date" value={selectedDate} onChange={(e) => { setSelectedDate(e.target.value); setSelectedSlot(null) }} min={new Date().toISOString().split('T')[0]} />
          </div>
          {selectedDate && (
            <div className="space-y-2">
              <label className="text-sm font-medium">Available Slots</label>
              {slotsLoading ? (
                <p className="text-sm text-muted-foreground">Loading slots...</p>
              ) : slots.length === 0 ? (
                <p className="text-sm text-muted-foreground">No slots available for this date.</p>
              ) : (
                <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2">
                  {slots.map((slot: any) => (
                    <button key={slot.startTime} disabled={slot.isBooked} onClick={() => setSelectedSlot(slot)}
                      className={cn('p-2.5 rounded-lg border text-sm font-medium transition-all', slot.isBooked ? 'bg-muted text-muted-foreground cursor-not-allowed opacity-50' : selectedSlot?.startTime === slot.startTime ? 'bg-primary text-white border-primary' : 'hover:border-primary hover:bg-primary/5')}
                    >
                      {formatTime(slot.startTime)}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
          {selectedSlot && (
            <>
              <div className="space-y-2">
                <label className="text-sm font-medium">Reason (optional)</label>
                <Textarea placeholder="Briefly describe your reason for visit..." value={reason} onChange={(e) => setReason(e.target.value)} />
              </div>
              <Button className="w-full h-11" onClick={() => setStep(3)}>Continue to Confirm</Button>
            </>
          )}
        </div>
      )}

      {/* Step 3: Confirm */}
      {step === 3 && selectedDoctor && selectedSlot && (
        <div className="max-w-lg space-y-4">
          <Card>
            <CardContent className="p-6 space-y-4">
              <h3 className="font-semibold text-lg">Booking Summary</h3>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between"><span className="text-muted-foreground">Doctor</span><span className="font-medium">Dr. {selectedDoctor.user?.firstName} {selectedDoctor.user?.lastName}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Specialization</span><span>{selectedDoctor.specialization}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Date</span><span>{selectedDate}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Time</span><span>{formatTime(selectedSlot.startTime)} - {formatTime(selectedSlot.endTime)}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Fee</span><span className="font-semibold">${selectedDoctor.consultationFee}</span></div>
                {reason && <div className="flex justify-between"><span className="text-muted-foreground">Reason</span><span className="text-right max-w-[200px]">{reason}</span></div>}
              </div>
            </CardContent>
          </Card>
          <Button className="w-full h-11" onClick={handleBook} disabled={createMutation.isPending}>
            {createMutation.isPending ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Booking...</> : 'Confirm Booking'}
          </Button>
        </div>
      )}
    </motion.div>
  )
}
