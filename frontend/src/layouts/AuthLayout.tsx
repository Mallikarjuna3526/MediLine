import { Outlet, Link } from 'react-router-dom'
import { Heart } from 'lucide-react'

export default function AuthLayout() {
  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-slate-50 via-teal-50/30 to-cyan-50/30">
      {/* Header */}
      <div className="p-6">
        <Link to="/" className="flex items-center gap-2.5 w-fit">
          <div className="w-9 h-9 rounded-lg gradient-hero flex items-center justify-center">
            <Heart className="w-5 h-5 text-white" />
          </div>
          <span className="text-xl font-bold gradient-text">MediLink</span>
        </Link>
      </div>
      {/* Content */}
      <div className="flex-1 flex items-center justify-center px-4 pb-8">
        <Outlet />
      </div>
    </div>
  )
}
