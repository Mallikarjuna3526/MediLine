import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'
import { LucideIcon } from 'lucide-react'

interface StatCardProps {
  title: string
  value: string | number
  icon: LucideIcon
  description?: string
  trend?: { value: number; isPositive: boolean }
  color?: 'teal' | 'blue' | 'purple' | 'orange' | 'emerald' | 'pink'
  delay?: number
}

const colorMap = {
  teal: 'from-teal-500 to-teal-600 shadow-teal-200',
  blue: 'from-blue-500 to-blue-600 shadow-blue-200',
  purple: 'from-purple-500 to-purple-600 shadow-purple-200',
  orange: 'from-orange-500 to-orange-600 shadow-orange-200',
  emerald: 'from-emerald-500 to-emerald-600 shadow-emerald-200',
  pink: 'from-pink-500 to-pink-600 shadow-pink-200',
}

const bgColorMap = {
  teal: 'bg-teal-50',
  blue: 'bg-blue-50',
  purple: 'bg-purple-50',
  orange: 'bg-orange-50',
  emerald: 'bg-emerald-50',
  pink: 'bg-pink-50',
}

export default function StatCard({ title, value, icon: Icon, description, trend, color = 'teal', delay = 0 }: StatCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay }}
      className="relative overflow-hidden rounded-xl border bg-card p-6 shadow-sm hover:shadow-md transition-shadow group"
    >
      <div className="flex items-start justify-between">
        <div className="space-y-2">
          <p className="text-sm font-medium text-muted-foreground">{title}</p>
          <motion.p
            className="text-3xl font-bold tracking-tight"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: delay + 0.2 }}
          >
            {value}
          </motion.p>
          {description && (
            <p className="text-xs text-muted-foreground">{description}</p>
          )}
          {trend && (
            <div className={cn('flex items-center gap-1 text-xs font-medium', trend.isPositive ? 'text-emerald-600' : 'text-red-600')}>
              <span>{trend.isPositive ? '↑' : '↓'} {Math.abs(trend.value)}%</span>
              <span className="text-muted-foreground">vs last month</span>
            </div>
          )}
        </div>
        <div className={cn('flex items-center justify-center w-12 h-12 rounded-xl bg-gradient-to-br shadow-lg group-hover:scale-110 transition-transform', colorMap[color])}>
          <Icon className="w-6 h-6 text-white" />
        </div>
      </div>
      {/* Decorative gradient orb */}
      <div className={cn('absolute -bottom-6 -right-6 w-24 h-24 rounded-full opacity-10', bgColorMap[color])} />
    </motion.div>
  )
}
