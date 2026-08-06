import { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { LifeBuoy, LayoutDashboard, LogIn, LogOut, TicketPlus, UserCheck, Loader2 } from 'lucide-react'

export default function Navbar() {
  const { user, signOut } = useAuth()
  const [isSigningOut, setIsSigningOut] = useState(false)
  const navigate = useNavigate()
  const location = useLocation()

  const handleSignOut = async () => {
    setIsSigningOut(true)
    try {
      await signOut()
      navigate('/login')
    } catch (error) {
      console.error('Failed to log out:', error.message)
    } finally {
      setIsSigningOut(false)
    }
  }

  const isActive = (path) => location.pathname === path

  return (
    <header class="sticky top-0 z-50 backdrop-blur-md bg-slate-950/80 border-b border-slate-800/80">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        
        {/* Brand */}
        <Link to="/" class="flex items-center gap-2.5 group">
          <div class="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-600 to-amber-500 flex items-center justify-center shadow-lg shadow-indigo-500/20 group-hover:scale-105 transition-transform duration-200">
            <LifeBuoy class="w-5 h-5 text-white" />
          </div>
          <span class="font-bold text-lg text-slate-100 tracking-tight">
            Support<span class="text-indigo-400">Hub</span>
          </span>
        </Link>

        {/* Navigation Links */}
        <nav class="flex items-center gap-1 sm:gap-2">
          <Link
            to="/"
            class={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
              isActive('/')
                ? 'bg-indigo-950/60 text-indigo-400 border border-indigo-800/50 shadow-sm'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
            }`}
          >
            <TicketPlus class="w-4 h-4" />
            <span>Submit Ticket</span>
          </Link>

          <Link
            to="/dashboard"
            class={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
              isActive('/dashboard')
                ? 'bg-indigo-950/60 text-indigo-400 border border-indigo-800/50 shadow-sm'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
            }`}
          >
            <LayoutDashboard class="w-4 h-4" />
            <span>Dashboard</span>
          </Link>

          {!user && (
            <Link
              to="/login"
              class={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                isActive('/login')
                  ? 'bg-indigo-950/60 text-indigo-400 border border-indigo-800/50 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
              }`}
            >
              <LogIn class="w-4 h-4" />
              <span>Login</span>
            </Link>
          )}
        </nav>

        {/* Auth Section */}
        <div class="flex items-center gap-3">
          {user ? (
            <div class="flex items-center gap-3">
              <div class="hidden md:flex items-center gap-2 px-3 py-1 bg-slate-900/90 border border-slate-800 rounded-full text-xs text-slate-300">
                <UserCheck class="w-3.5 h-3.5 text-emerald-400" />
                <span class="truncate max-w-[140px] font-mono">{user.email}</span>
              </div>
              <button
                onClick={handleSignOut}
                disabled={isSigningOut}
                class="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-rose-400 hover:text-rose-300 bg-rose-950/30 hover:bg-rose-950/60 border border-rose-900/40 rounded-lg transition-all disabled:opacity-50 cursor-pointer"
              >
                {isSigningOut ? (
                  <>
                    <Loader2 class="w-3.5 h-3.5 animate-spin text-rose-400" />
                    <span>Signing Out...</span>
                  </>
                ) : (
                  <>
                    <LogOut class="w-3.5 h-3.5" />
                    <span>Sign Out</span>
                  </>
                )}
              </button>
            </div>
          ) : (
            <Link
              to="/login"
              class="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 rounded-lg shadow-md shadow-indigo-600/20 transition-all"
            >
              <LogIn class="w-3.5 h-3.5" />
              <span>Agent Login</span>
            </Link>
          )}
        </div>

      </div>
    </header>
  )
}
