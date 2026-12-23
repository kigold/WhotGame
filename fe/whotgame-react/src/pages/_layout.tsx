import { Outlet, useNavigate } from 'react-router-dom'
import { useAuthStore } from '@/store'
import { LogOut, Gamepad2 } from 'lucide-react'

export default function Layout() {
  const { user, logout } = useAuthStore()
  const navigate = useNavigate()

  return (
    <div className="min-h-screen bg-whot-dark">
      <nav className="glass-panel sticky top-4 z-40 mx-6 rounded-3xl border border-white/10 backdrop-blur-md">
        <div className="flex items-center justify-between px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-brand-600 rounded-2xl flex items-center justify-center shadow-lg shadow-brand-500/30">
              <Gamepad2 className="w-6 h-6 text-white" />
            </div>
            <span className="text-xl font-bold text-white tracking-tight">Whot Game</span>
          </div>

          <div className="flex items-center gap-4">
            {user ? (
              <div className="flex items-center gap-3 px-4 py-2 rounded-full bg-white/5 border border-white/10">
                <div className="text-sm text-white/80">Hi, {user.name}</div>
                <img
                  src={`https://ui-avatars.com/api/?name=${encodeURIComponent(user.name)}&background=random&size=128`}
                  alt={user.name}
                  className="w-8 h-8 rounded-full object-cover border border-white/20"
                />
                <button
                  onClick={() => {
                    logout()
                    navigate('/login')
                  }}
                  className="text-white/60 hover:text-white transition-colors"
                  title="Sign out"
                >
                  <LogOut className="w-5 h-5" />
                </button>
              </div>
            ) : null}
          </div>
        </div>
      </nav>

      <main className="mx-6 mt-4 pb-12">
        <Outlet />
      </main>
    </div>
  )
}
