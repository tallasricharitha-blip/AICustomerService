import { Routes, Route } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import Navbar from './components/Navbar'
import ProtectedRoute from './components/ProtectedRoute'
import SubmitTicket from './pages/SubmitTicket'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'

export default function App() {
  return (
    <AuthProvider>
      <div class="min-h-screen flex flex-col bg-[#090d16] text-slate-100 selection:bg-indigo-500 selection:text-white">
        <Navbar />
        <main class="flex-1">
          <Routes>
            <Route path="/" element={<SubmitTicket />} />
            <Route path="/login" element={<Login />} />
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <Dashboard />
                </ProtectedRoute>
              }
            />
            <Route path="*" element={<SubmitTicket />} />
          </Routes>
        </main>
        <footer class="border-t border-slate-800/60 py-6 text-center text-xs text-slate-500">
          <p>© {new Date().getFullYear()} NexusAI Support System. Connected to Supabase & Groq AI.</p>
        </footer>
      </div>
    </AuthProvider>
  )
}
