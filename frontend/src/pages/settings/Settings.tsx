import { useState } from 'react'
import { motion } from 'framer-motion'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { useAuth } from '@/context/AuthContext'
import api from '@/lib/axios'
import PageHeader from '@/components/shared/PageHeader'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Separator } from '@/components/ui/separator'
import { Loader2, Save } from 'lucide-react'

export default function Settings() {
  const { user, refreshUser } = useAuth()
  const [saving, setSaving] = useState(false)
  const { register, handleSubmit } = useForm({
    defaultValues: {
      firstName: user?.firstName || '',
      lastName: user?.lastName || '',
      phone: user?.phone || '',
      currentPassword: '',
      newPassword: '',
      // Patient fields
      address: user?.patient?.address || '',
      city: user?.patient?.city || '',
      state: user?.patient?.state || '',
      zipCode: user?.patient?.zipCode || '',
      allergies: user?.patient?.allergies || '',
      conditions: user?.patient?.conditions || '',
      emergencyName: user?.patient?.emergencyName || '',
      emergencyPhone: user?.patient?.emergencyPhone || '',
      // Doctor fields
      bio: user?.doctor?.bio || '',
      consultationFee: user?.doctor?.consultationFee || 0,
      experience: user?.doctor?.experience || 0,
    },
  })

  const onSubmit = async (data: any) => {
    setSaving(true)
    try {
      const payload: any = { firstName: data.firstName, lastName: data.lastName, phone: data.phone }
      if (data.currentPassword && data.newPassword) {
        payload.currentPassword = data.currentPassword
        payload.newPassword = data.newPassword
      }
      if (user?.role === 'PATIENT') {
        Object.assign(payload, { address: data.address, city: data.city, state: data.state, zipCode: data.zipCode, allergies: data.allergies, conditions: data.conditions, emergencyName: data.emergencyName, emergencyPhone: data.emergencyPhone })
      }
      if (user?.role === 'DOCTOR') {
        Object.assign(payload, { bio: data.bio, consultationFee: data.consultationFee, experience: data.experience })
      }
      await api.put('/auth/profile', payload)
      await refreshUser()
      toast.success('Profile updated successfully')
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Update failed')
    } finally {
      setSaving(false)
    }
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <PageHeader title="Settings" description="Manage your profile and preferences" />
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 max-w-2xl">
        <Card>
          <CardHeader><CardTitle className="text-base">Personal Information</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2"><Label>First Name</Label><Input {...register('firstName')} /></div>
              <div className="space-y-2"><Label>Last Name</Label><Input {...register('lastName')} /></div>
            </div>
            <div className="space-y-2"><Label>Email</Label><Input value={user?.email} disabled className="bg-muted" /></div>
            <div className="space-y-2"><Label>Phone</Label><Input {...register('phone')} /></div>
          </CardContent>
        </Card>

        {user?.role === 'PATIENT' && (
          <Card>
            <CardHeader><CardTitle className="text-base">Medical Profile</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2"><Label>Address</Label><Input {...register('address')} /></div>
                <div className="space-y-2"><Label>City</Label><Input {...register('city')} /></div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2"><Label>State</Label><Input {...register('state')} /></div>
                <div className="space-y-2"><Label>Zip Code</Label><Input {...register('zipCode')} /></div>
              </div>
              <div className="space-y-2"><Label>Allergies</Label><Textarea {...register('allergies')} placeholder="List any allergies" /></div>
              <div className="space-y-2"><Label>Medical Conditions</Label><Textarea {...register('conditions')} placeholder="Existing conditions" /></div>
              <Separator />
              <p className="text-sm font-medium">Emergency Contact</p>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2"><Label>Name</Label><Input {...register('emergencyName')} /></div>
                <div className="space-y-2"><Label>Phone</Label><Input {...register('emergencyPhone')} /></div>
              </div>
            </CardContent>
          </Card>
        )}

        {user?.role === 'DOCTOR' && (
          <Card>
            <CardHeader><CardTitle className="text-base">Professional Profile</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2"><Label>Bio</Label><Textarea {...register('bio')} placeholder="Professional bio" /></div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2"><Label>Consultation Fee ($)</Label><Input type="number" {...register('consultationFee')} /></div>
                <div className="space-y-2"><Label>Experience (years)</Label><Input type="number" {...register('experience')} /></div>
              </div>
            </CardContent>
          </Card>
        )}

        <Card>
          <CardHeader><CardTitle className="text-base">Change Password</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2"><Label>Current Password</Label><Input type="password" {...register('currentPassword')} placeholder="Enter current password" /></div>
            <div className="space-y-2"><Label>New Password</Label><Input type="password" {...register('newPassword')} placeholder="Enter new password" /></div>
          </CardContent>
        </Card>

        <Button type="submit" disabled={saving} className="h-11">
          {saving ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Saving...</> : <><Save className="w-4 h-4 mr-2" />Save Changes</>}
        </Button>
      </form>
    </motion.div>
  )
}
