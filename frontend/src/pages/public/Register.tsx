import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { motion } from 'framer-motion'
import { toast } from 'sonner'
import { useAuth } from '@/context/AuthContext'
import { useDepartments } from '@/hooks/useAdmin'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { User, Mail, Lock, Loader2, Eye, EyeOff, Stethoscope, UserCircle } from 'lucide-react'

const baseSchema = z.object({
  firstName: z.string().min(2, 'At least 2 characters').max(50),
  lastName: z.string().min(2, 'At least 2 characters').max(50),
  email: z.string().email('Please enter a valid email'),
  password: z.string().min(6, 'At least 6 characters').regex(/\d/, 'Must contain a number'),
  phone: z.string().optional(),
  role: z.enum(['PATIENT', 'DOCTOR']),
})

const doctorSchema = baseSchema.extend({
  specialization: z.string().min(1, 'Required'),
  qualification: z.string().min(1, 'Required'),
  experience: z.coerce.number().min(0),
  licenseNumber: z.string().min(1, 'Required'),
  consultationFee: z.coerce.number().min(0),
  departmentId: z.string().optional(),
})

type FormData = z.infer<typeof doctorSchema>

export default function Register() {
  const { register: registerUser } = useAuth()
  const navigate = useNavigate()
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [role, setRole] = useState<'PATIENT' | 'DOCTOR'>('PATIENT')

  const schema = role === 'DOCTOR' ? doctorSchema : baseSchema
  const { register, handleSubmit, setValue, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema as any),
    defaultValues: { role: 'PATIENT' },
  })

  const onSubmit = async (data: FormData) => {
    setIsLoading(true)
    try {
      await registerUser({ ...data, role })
      toast.success(role === 'DOCTOR' ? 'Account created! Pending admin approval.' : 'Account created successfully!')
      navigate('/dashboard')
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Registration failed.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }} className="w-full max-w-lg">
      <Card className="shadow-xl border-0 bg-card/80 backdrop-blur">
        <CardHeader className="text-center pb-2">
          <CardTitle className="text-2xl font-bold">Create Account</CardTitle>
          <CardDescription>Join MediLink as a patient or healthcare provider</CardDescription>
        </CardHeader>
        <CardContent>
          {/* Role Selection */}
          <div className="grid grid-cols-2 gap-3 mb-6">
            <button
              type="button"
              onClick={() => { setRole('PATIENT'); setValue('role', 'PATIENT') }}
              className={`flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all ${role === 'PATIENT' ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/30'}`}
            >
              <UserCircle className={`w-8 h-8 ${role === 'PATIENT' ? 'text-primary' : 'text-muted-foreground'}`} />
              <span className={`text-sm font-medium ${role === 'PATIENT' ? 'text-primary' : 'text-muted-foreground'}`}>Patient</span>
            </button>
            <button
              type="button"
              onClick={() => { setRole('DOCTOR'); setValue('role', 'DOCTOR') }}
              className={`flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all ${role === 'DOCTOR' ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/30'}`}
            >
              <Stethoscope className={`w-8 h-8 ${role === 'DOCTOR' ? 'text-primary' : 'text-muted-foreground'}`} />
              <span className={`text-sm font-medium ${role === 'DOCTOR' ? 'text-primary' : 'text-muted-foreground'}`}>Doctor</span>
            </button>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label htmlFor="firstName">First Name</Label>
                <Input id="firstName" placeholder="John" {...register('firstName')} />
                {errors.firstName && <p className="text-xs text-destructive">{errors.firstName.message}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="lastName">Last Name</Label>
                <Input id="lastName" placeholder="Doe" {...register('lastName')} />
                {errors.lastName && <p className="text-xs text-destructive">{errors.lastName.message}</p>}
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input id="email" type="email" placeholder="you@example.com" className="pl-10" {...register('email')} />
              </div>
              {errors.email && <p className="text-xs text-destructive">{errors.email.message}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input id="password" type={showPassword ? 'text' : 'password'} placeholder="••••••••" className="pl-10 pr-10" {...register('password')} />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {errors.password && <p className="text-xs text-destructive">{errors.password.message}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="phone">Phone (optional)</Label>
              <Input id="phone" placeholder="+1234567890" {...register('phone')} />
            </div>

            {/* Doctor fields */}
            {role === 'DOCTOR' && (
              <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="space-y-4 border-t pt-4">
                <p className="text-sm font-medium text-muted-foreground">Professional Details</p>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-2">
                    <Label>Specialization</Label>
                    <Input placeholder="Cardiology" {...register('specialization')} />
                    {errors.specialization && <p className="text-xs text-destructive">{errors.specialization.message}</p>}
                  </div>
                  <div className="space-y-2">
                    <Label>Qualification</Label>
                    <Input placeholder="MD, FACC" {...register('qualification')} />
                    {errors.qualification && <p className="text-xs text-destructive">{errors.qualification.message}</p>}
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-3">
                  <div className="space-y-2">
                    <Label>Experience (yrs)</Label>
                    <Input type="number" placeholder="5" {...register('experience')} />
                  </div>
                  <div className="space-y-2">
                    <Label>License #</Label>
                    <Input placeholder="MED-001" {...register('licenseNumber')} />
                    {errors.licenseNumber && <p className="text-xs text-destructive">{errors.licenseNumber.message}</p>}
                  </div>
                  <div className="space-y-2">
                    <Label>Fee ($)</Label>
                    <Input type="number" placeholder="100" {...register('consultationFee')} />
                  </div>
                </div>
              </motion.div>
            )}

            <Button type="submit" className="w-full h-11" disabled={isLoading}>
              {isLoading ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Creating account...</> : 'Create Account'}
            </Button>
          </form>
        </CardContent>
        <CardFooter className="justify-center">
          <p className="text-sm text-muted-foreground">
            Already have an account? <Link to="/login" className="text-primary font-medium hover:underline">Sign in</Link>
          </p>
        </CardFooter>
      </Card>
    </motion.div>
  )
}
