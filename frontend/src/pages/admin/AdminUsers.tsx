import { useState } from 'react'
import { motion } from 'framer-motion'
import { toast } from 'sonner'
import { useAdminUsers, useToggleUserStatus } from '@/hooks/useAdmin'
import PageHeader from '@/components/shared/PageHeader'
import StatusBadge from '@/components/shared/StatusBadge'
import EmptyState from '@/components/shared/EmptyState'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Search, UserCheck, UserX, Users } from 'lucide-react'
import { formatDate, getInitials } from '@/lib/utils'
import type { User } from '@/types'

export default function AdminUsers() {
  const [search, setSearch] = useState('')
  const [roleFilter, setRoleFilter] = useState('all')
  const params: any = {}
  if (search) params.search = search
  if (roleFilter !== 'all') params.role = roleFilter

  const { data, isLoading } = useAdminUsers(params)
  const toggleStatus = useToggleUserStatus()
  const users: User[] = data?.data?.users || []

  const handleToggle = async (id: string, currentlyActive: boolean) => {
    try {
      await toggleStatus.mutateAsync({ id, isActive: !currentlyActive })
      toast.success(`User ${currentlyActive ? 'deactivated' : 'activated'}`)
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed')
    }
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <PageHeader title="User Management" description="Manage all platform users" />
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input placeholder="Search users..." className="pl-10" value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <Select value={roleFilter} onValueChange={setRoleFilter}>
          <SelectTrigger className="w-40"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Roles</SelectItem>
            <SelectItem value="PATIENT">Patients</SelectItem>
            <SelectItem value="DOCTOR">Doctors</SelectItem>
            <SelectItem value="ADMIN">Admins</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {users.length === 0 ? (
        <EmptyState title="No users found" icon={<Users className="w-8 h-8 text-muted-foreground" />} />
      ) : (
        <div className="space-y-2">
          {users.map((u, i) => (
            <motion.div key={u.id} initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.02 }}>
              <Card>
                <CardContent className="p-4 flex items-center gap-4">
                  <Avatar className="h-10 w-10"><AvatarFallback className="text-xs">{getInitials(u.firstName, u.lastName)}</AvatarFallback></Avatar>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium">{u.firstName} {u.lastName}</p>
                    <p className="text-xs text-muted-foreground">{u.email}</p>
                  </div>
                  <Badge variant="secondary" className="capitalize">{u.role.toLowerCase()}</Badge>
                  {u.doctor?.status && <StatusBadge status={u.doctor.status} />}
                  <Badge variant={u.isActive ? 'success' : 'destructive'}>{u.isActive ? 'Active' : 'Inactive'}</Badge>
                  <span className="text-xs text-muted-foreground hidden md:block">{formatDate(u.createdAt)}</span>
                  {u.role !== 'ADMIN' && (
                    <Button size="sm" variant={u.isActive ? 'outline' : 'success'} onClick={() => handleToggle(u.id, u.isActive)}>
                      {u.isActive ? <><UserX className="w-3.5 h-3.5 mr-1" />Deactivate</> : <><UserCheck className="w-3.5 h-3.5 mr-1" />Activate</>}
                    </Button>
                  )}
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      )}
    </motion.div>
  )
}
