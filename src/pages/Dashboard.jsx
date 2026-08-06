import { useState, useEffect, useMemo } from 'react'
import { supabase } from '../lib/supabase'
import { 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  CartesianGrid, 
  Cell 
} from 'recharts'
import { 
  RefreshCw, 
  Search, 
  Filter, 
  Clock, 
  User, 
  Mail, 
  AlertCircle, 
  CheckCircle2, 
  Inbox, 
  ChevronRight,
  Shield,
  Tag,
  Sparkles,
  Loader2,
  Smile,
  Meh,
  Frown,
  BarChart2
} from 'lucide-react'

export default function Dashboard() {
  const [tickets, setTickets] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [filterStatus, setFilterStatus] = useState('all')
  const [filterPriority, setFilterPriority] = useState('all')
  const [aiLoading, setAiLoading] = useState({})
  const [aiResponses, setAiResponses] = useState({})
  const [statusUpdating, setStatusUpdating] = useState({})

  const fetchTickets = async () => {
    setLoading(true)
    setError(null)
    try {
      const { data, error } = await supabase
        .from('tickets')
        .select('*')
        .order('created_at', { ascending: false })

      if (error) throw error
      setTickets(data || [])
    } catch (err) {
      console.error('Error fetching tickets:', err)
      setError(err.message || 'Failed to load tickets from Supabase.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchTickets()
  }, [])

  const updateStatus = async (ticketId, newStatus) => {
    setStatusUpdating(prev => ({ ...prev, [ticketId]: true }))
    try {
      const { error } = await supabase
        .from('tickets')
        .update({ status: newStatus })
        .eq('id', ticketId)

      if (error) throw error
      
      setTickets(prev =>
        prev.map(t => t.id === ticketId ? { ...t, status: newStatus } : t)
      )
    } catch (err) {
      console.error('Error updating status:', err)
      alert('Failed to update ticket status: ' + err.message)
    } finally {
      setStatusUpdating(prev => ({ ...prev, [ticketId]: false }))
    }
  }

  const handleGenerateAiResponse = async (ticket) => {
    const key = ticket.id || ticket.message
    setAiLoading(prev => ({ ...prev, [key]: true }))
    try {
      const baseUrl = (import.meta.env.VITE_API_URL || 'http://localhost:5000').replace(/\/$/, '')
      const res = await fetch(`${baseUrl}/api/generate-response`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: ticket.message }),
      })
      
      if (!res.ok) {
        const errorData = await res.json()
        throw new Error(errorData.error || 'Failed to generate AI response')
      }

      const data = await res.json()
      setAiResponses(prev => ({ ...prev, [key]: data }))

      // Update Supabase tickets table row for this ticket's id
      if (ticket.id) {
        const { error: updateErr } = await supabase
          .from('tickets')
          .update({
            ai_reply: data.reply,
            sentiment: data.sentiment,
            priority: data.priority,
            category: data.category,
          })
          .eq('id', ticket.id)

        if (updateErr) {
          console.warn('Could not update Supabase ticket row:', updateErr.message)
        } else {
          // Update local tickets state so UI badges reflect saved fields
          setTickets(prev =>
            prev.map(t =>
              t.id === ticket.id
                ? {
                    ...t,
                    ai_reply: data.reply,
                    sentiment: data.sentiment,
                    priority: data.priority,
                    category: data.category,
                  }
                : t
            )
          )
        }
      }
    } catch (err) {
      console.error('AI Generation Error:', err)
      alert('Error generating AI response: ' + err.message)
    } finally {
      setAiLoading(prev => ({ ...prev, [key]: false }))
    }
  }

  const categoryChartData = useMemo(() => {
    const counts = {}
    tickets.forEach(ticket => {
      const cat = ticket.category || 'General Inquiry'
      counts[cat] = (counts[cat] || 0) + 1
    })
    return Object.entries(counts).map(([category, count]) => ({
      category,
      count
    }))
  }, [tickets])

  const categoryBarColors = ['#6366f1', '#3b82f6', '#06b6d4', '#10b981', '#f59e0b', '#ec4899']

  const filteredTickets = tickets.filter(ticket => {
    const messageMatch = (ticket.message || '').toLowerCase().includes(searchTerm.toLowerCase())
    const nameMatch = (ticket.customer_name || ticket.name || '').toLowerCase().includes(searchTerm.toLowerCase())
    const emailMatch = (ticket.customer_email || ticket.email || '').toLowerCase().includes(searchTerm.toLowerCase())
    const matchesSearch = messageMatch || nameMatch || emailMatch

    const matchesStatus = filterStatus === 'all' || (ticket.status || 'open').toLowerCase() === filterStatus.toLowerCase()
    const matchesPriority = filterPriority === 'all' || (ticket.priority || 'medium').toLowerCase() === filterPriority.toLowerCase()

    return matchesSearch && matchesStatus && matchesPriority
  })

  const getPriorityBadge = (priority) => {
    const val = (priority || 'medium').toLowerCase()
    switch (val) {
      case 'urgent':
        return 'bg-rose-500/20 text-rose-300 border-rose-500/30'
      case 'high':
        return 'bg-amber-500/20 text-amber-300 border-amber-500/30'
      case 'medium':
        return 'bg-blue-500/20 text-blue-300 border-blue-500/30'
      case 'low':
      default:
        return 'bg-slate-500/20 text-slate-300 border-slate-500/30'
    }
  }

  const getStatusBadge = (status) => {
    const val = (status || 'open').toLowerCase()
    switch (val) {
      case 'resolved':
        return 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40 font-semibold shadow-sm'
      case 'closed':
        return 'bg-slate-700/30 text-slate-300 border-slate-600/40 font-medium'
      case 'in-progress':
      case 'in_progress':
        return 'bg-indigo-500/20 text-indigo-300 border-indigo-500/40 font-semibold shadow-sm'
      case 'open':
      default:
        return 'bg-amber-500/20 text-amber-300 border-amber-500/40 font-semibold shadow-sm'
    }
  }

  return (
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      
      {/* Header & Controls */}
      <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
        <div>
          <div class="flex items-center gap-2 text-indigo-400 text-xs font-semibold uppercase tracking-wider mb-1">
            <Shield class="w-4 h-4" />
            <span>NexusAI Agent Workspace</span>
          </div>
          <h1 class="text-3xl font-extrabold text-white tracking-tight">Support Tickets</h1>
          <p class="text-sm text-slate-400 mt-1">
            Overview of all incoming customer requests from Supabase.
          </p>
        </div>

        <div class="flex items-center gap-3">
          <button
            onClick={fetchTickets}
            disabled={loading}
            class="flex items-center gap-2 px-3.5 py-2 bg-slate-900 hover:bg-slate-800 border border-slate-800 rounded-xl text-xs font-medium text-slate-200 transition-all disabled:opacity-50 cursor-pointer"
          >
            <RefreshCw class={`w-3.5 h-3.5 text-indigo-400 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Category Analytics Chart */}
      {!loading && categoryChartData.length > 0 && (
        <div class="glass-card p-6 rounded-2xl mb-8">
          <div class="flex items-center justify-between mb-4">
            <div class="flex items-center gap-2">
              <div class="p-2 rounded-lg bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                <BarChart2 class="w-4 h-4" />
              </div>
              <div>
                <h3 class="text-sm font-semibold text-white">Tickets by Category</h3>
                <p class="text-xs text-slate-400">Distribution of loaded tickets grouped by category</p>
              </div>
            </div>
            <span class="px-2.5 py-1 rounded-full bg-slate-900 border border-slate-800 text-xs font-semibold text-indigo-400">
              {tickets.length} Total Tickets
            </span>
          </div>

          <div class="h-56 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                <XAxis dataKey="category" stroke="#94a3b8" fontSize={11} tickLine={false} />
                <YAxis stroke="#94a3b8" fontSize={11} allowDecimals={false} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderColor: '#334155',
                    borderRadius: '12px',
                    color: '#f8fafc',
                    fontSize: '12px',
                    boxShadow: '0 10px 15px -3px rgba(0,0,0,0.5)',
                  }}
                  cursor={{ fill: 'rgba(255, 255, 255, 0.03)' }}
                />
                <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                  {categoryChartData.map((entry, idx) => (
                    <Cell key={`cell-${idx}`} fill={categoryBarColors[idx % categoryBarColors.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Filter Bar */}
      <div class="glass-card p-4 rounded-2xl mb-8 flex flex-col md:flex-row gap-4 items-center justify-between">
        {/* Search */}
        <div class="relative w-full md:w-80">
          <Search class="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
          <input
            type="text"
            placeholder="Search tickets by message, name, email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            class="w-full pl-10 pr-4 py-2 rounded-xl glass-input text-white text-xs placeholder-slate-500"
          />
        </div>

        {/* Filter Dropdowns */}
        <div class="flex flex-wrap items-center gap-3 w-full md:w-auto">
          <div class="flex items-center gap-1.5 text-xs text-slate-400">
            <Filter class="w-3.5 h-3.5 text-slate-500" />
            <span>Filter:</span>
          </div>

          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            class="px-3 py-2 rounded-xl glass-input text-slate-300 text-xs bg-slate-900"
          >
            <option value="all">All Statuses</option>
            <option value="open">Open</option>
            <option value="in-progress">In Progress</option>
            <option value="resolved">Resolved</option>
          </select>

          <select
            value={filterPriority}
            onChange={(e) => setFilterPriority(e.target.value)}
            class="px-3 py-2 rounded-xl glass-input text-slate-300 text-xs bg-slate-900"
          >
            <option value="all">All Priorities</option>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
            <option value="urgent">Urgent</option>
          </select>
        </div>
      </div>

      {/* Ticket List / Grid */}
      {error && (
        <div class="p-4 rounded-2xl bg-rose-950/40 border border-rose-800/60 text-rose-300 text-sm flex items-center gap-3 mb-6">
          <AlertCircle class="w-5 h-5 text-rose-400 shrink-0" />
          <div>
            <p class="font-semibold">Error Loading Tickets</p>
            <p class="text-rose-300/90 text-xs">{error}</p>
          </div>
        </div>
      )}

      {loading ? (
        <div class="py-20 text-center">
          <RefreshCw class="w-8 h-8 text-indigo-500 animate-spin mx-auto mb-3" />
          <p class="text-sm text-slate-400">Fetching tickets from Supabase database...</p>
        </div>
      ) : filteredTickets.length === 0 ? (
        <div class="glass-card py-16 text-center rounded-2xl">
          <Inbox class="w-12 h-12 text-slate-600 mx-auto mb-3" />
          <h3 class="text-lg font-semibold text-slate-300">No Support Tickets Found</h3>
          <p class="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
            {tickets.length === 0 
              ? 'No rows exist in the tickets table yet. Try submitting a new ticket from the public form!'
              : 'No tickets match your search or filter parameters.'}
          </p>
        </div>
      ) : (
        <div class="grid grid-cols-1 gap-4">
          {filteredTickets.map((ticket, index) => (
            <div
              key={ticket.id || index}
              class="glass-card p-5 sm:p-6 rounded-2xl hover:border-indigo-500/40 transition-all duration-200 group"
            >
              <div class="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-3">
                
                {/* User & Contact info */}
                <div class="flex items-start gap-3">
                  <div class="w-10 h-10 rounded-xl bg-slate-800 border border-slate-700/60 flex items-center justify-center text-indigo-400 shrink-0 font-bold text-sm">
                    {(ticket.customer_name || ticket.name || 'U').charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <h3 class="text-base font-semibold text-white group-hover:text-indigo-300 transition-colors">
                      {ticket.customer_name || ticket.name || 'Anonymous User'}
                    </h3>
                    <div class="flex items-center gap-3 text-xs text-slate-400 mt-0.5">
                      <span class="flex items-center gap-1">
                        <Mail class="w-3.5 h-3.5 text-slate-500" />
                        {ticket.customer_email || ticket.email || 'No Email'}
                      </span>
                      {ticket.created_at && (
                        <span class="flex items-center gap-1">
                          <Clock class="w-3.5 h-3.5 text-slate-500" />
                          {new Date(ticket.created_at).toLocaleString()}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Metadata Badges */}
                <div class="flex flex-wrap items-center gap-2">
                  {/* Category */}
                  {ticket.category && (
                    <span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-slate-900 border border-slate-800 text-slate-300 text-xs font-medium">
                      <Tag class="w-3 h-3 text-slate-400" />
                      {ticket.category}
                    </span>
                  )}

                  {/* Priority Badge */}
                  <span class={`px-2.5 py-1 rounded-md border text-xs font-semibold uppercase tracking-wider ${getPriorityBadge(ticket.priority)}`}>
                    Priority: {ticket.priority || 'Medium'}
                  </span>

                  {/* Status Badge & Select */}
                  <div class="relative group/status flex items-center gap-1.5">
                    {statusUpdating[ticket.id] ? (
                      <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border text-xs font-semibold bg-slate-900 text-amber-300 border-slate-700">
                        <Loader2 class="w-3 h-3 animate-spin text-amber-400" />
                        <span>Updating...</span>
                      </span>
                    ) : (
                      <span class={`px-2.5 py-1 rounded-md border text-xs font-semibold capitalize ${getStatusBadge(ticket.status)}`}>
                        Status: {ticket.status || 'Open'}
                      </span>
                    )}
                    
                    {/* Quick status switcher if id exists */}
                    {ticket.id && (
                      <select
                        value={ticket.status || 'open'}
                        disabled={statusUpdating[ticket.id]}
                        onChange={(e) => updateStatus(ticket.id, e.target.value)}
                        class="bg-slate-900 border border-slate-700 text-xs text-slate-200 rounded-md px-2 py-1 focus:ring-1 focus:ring-amber-500 disabled:opacity-50"
                      >
                        <option value="open">Mark Open</option>
                        <option value="in-progress">Mark In Progress</option>
                        <option value="resolved">Mark Resolved</option>
                        <option value="closed">Mark Closed</option>
                      </select>
                    )}
                  </div>
                </div>

              </div>

              {/* Ticket Message Body */}
              <div class="mt-3 pt-3 border-t border-slate-800/60">
                <p class="text-sm text-slate-300 leading-relaxed whitespace-pre-wrap">
                  {ticket.message || 'No message content provided.'}
                </p>
              </div>

              {/* AI Response Section */}
              <div class="mt-4 pt-3 border-t border-slate-800/40">
                {(() => {
                  const key = ticket.id || ticket.message
                  const aiData = aiResponses[key] || (ticket.ai_reply ? {
                    reply: ticket.ai_reply,
                    sentiment: ticket.sentiment,
                    priority: ticket.priority,
                    category: ticket.category
                  } : null)

                  if (aiData) {
                    return (
                      <div class="p-4 rounded-xl bg-indigo-950/30 border border-indigo-500/30 space-y-3">
                        <div class="flex flex-wrap items-center justify-between gap-2">
                          <div class="flex items-center gap-2 text-indigo-400 text-xs font-semibold">
                            <Sparkles class="w-4 h-4 text-indigo-400 animate-pulse" />
                            <span>AI Response Analysis</span>
                          </div>
                          <div class="flex flex-wrap items-center gap-2 text-xs">
                            <span class="px-2 py-0.5 rounded bg-slate-900 text-slate-300 border border-slate-800 capitalize">
                              Sentiment: <strong class="text-white">{aiData.sentiment || 'N/A'}</strong>
                            </span>
                            <span class="px-2 py-0.5 rounded bg-slate-900 text-slate-300 border border-slate-800 capitalize">
                              Priority: <strong class="text-white">{aiData.priority || 'N/A'}</strong>
                            </span>
                            <span class="px-2 py-0.5 rounded bg-slate-900 text-slate-300 border border-slate-800 capitalize">
                              Category: <strong class="text-white">{aiData.category || 'N/A'}</strong>
                            </span>
                          </div>
                        </div>

                        <div>
                          <span class="text-xs text-slate-400 block mb-1 font-medium">Generated Reply:</span>
                          <p class="text-xs text-slate-200 bg-slate-900/80 p-3 rounded-lg border border-slate-800/80 font-mono leading-relaxed whitespace-pre-wrap">
                            {aiData.reply}
                          </p>
                        </div>
                      </div>
                    )
                  }

                  return (
                    <button
                      onClick={() => handleGenerateAiResponse(ticket)}
                      disabled={aiLoading[key]}
                      class="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-md shadow-indigo-600/20 transition-all disabled:opacity-50 cursor-pointer"
                    >
                      {aiLoading[key] ? (
                        <>
                          <Loader2 class="w-3.5 h-3.5 animate-spin text-white" />
                          <span>Generating AI Response...</span>
                        </>
                      ) : (
                        <>
                          <Sparkles class="w-3.5 h-3.5 text-white" />
                          <span>Generate AI Response</span>
                        </>
                      )}
                    </button>
                  )
                })()}
              </div>

            </div>
          ))}
        </div>
      )}

    </div>
  )
}
