import { useState } from 'react'
import { supabase } from '../lib/supabase'
import { Send, CheckCircle2, AlertCircle, Loader2, MessageSquarePlus, User, Mail, FileText } from 'lucide-react'

export default function SubmitTicket() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    message: '',
    category: 'General Inquiry',
    priority: 'medium'
  })

  const [status, setStatus] = useState({
    loading: false,
    error: null,
    success: false,
  })

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setStatus({ loading: true, error: null, success: false })

    if (!formData.name.trim() || !formData.email.trim() || !formData.message.trim()) {
      setStatus({
        loading: false,
        error: 'Please fill in all required fields (Name, Email, Message).',
        success: false,
      })
      return
    }

    try {
      const { error } = await supabase.from('tickets').insert({
        customer_name: formData.name,
        customer_email: formData.email,
        message: formData.message,
        category: formData.category,
        priority: formData.priority,
      });

      if (error) throw error

      setStatus({ loading: false, error: null, success: true })
      setFormData({
        name: '',
        email: '',
        message: '',
        category: 'General Inquiry',
        priority: 'medium'
      })
    } catch (err) {
      console.error('Error submitting ticket:', err)
      setStatus({
        loading: false,
        error: err.message || 'Failed to submit support ticket. Please try again.',
        success: false,
      })
    }
  }

  return (
    <div class="max-w-3xl mx-auto px-4 py-12">
      {/* Header Banner */}
      <div class="text-center mb-10">
        <div class="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs font-semibold mb-4">
          <MessageSquarePlus class="w-4 h-4" />
          <span>NexusAI Support Portal</span>
        </div>
        <h1 class="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
          How can we help you today?
        </h1>
        <p class="mt-3 text-base text-slate-400 max-w-xl mx-auto">
          Submit your question or issue below and our support team will respond promptly.
        </p>
      </div>

      {/* Form Container */}
      <div class="glass-card p-6 sm:p-10 rounded-2xl shadow-2xl relative overflow-hidden">
        <div class="absolute -top-24 -right-24 w-48 h-48 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none"></div>

        {status.success ? (
          <div class="py-8 text-center space-y-4">
            <div class="w-16 h-16 bg-emerald-500/20 text-emerald-400 rounded-full flex items-center justify-center mx-auto border border-emerald-500/30">
              <CheckCircle2 class="w-10 h-10" />
            </div>
            <h3 class="text-2xl font-bold text-white">Ticket Submitted Successfully!</h3>
            <p class="text-slate-300 text-sm max-w-md mx-auto">
              Thank you for contacting us. A row has been created in the database and an agent will review your request shortly.
            </p>
            <div class="pt-4">
              <button
                onClick={() => setStatus({ loading: false, error: null, success: false })}
                class="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-medium rounded-xl text-sm transition-all shadow-md shadow-indigo-600/25"
              >
                Submit Another Ticket
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} class="space-y-6">
            {status.error && (
              <div class="p-4 rounded-xl bg-rose-950/40 border border-rose-800/60 text-rose-300 text-sm flex items-start gap-3">
                <AlertCircle class="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
                <div>
                  <p class="font-semibold">Submission Error</p>
                  <p class="text-rose-300/90">{status.error}</p>
                </div>
              </div>
            )}

            {/* Name Field */}
            <div>
              <label class="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                Your Full Name <span class="text-indigo-400">*</span>
              </label>
              <div class="relative">
                <User class="w-5 h-5 text-slate-500 absolute left-3.5 top-3" />
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="e.g. Alex Morgan"
                  required
                  class="w-full pl-11 pr-4 py-2.5 rounded-xl glass-input text-white placeholder-slate-500 text-sm"
                />
              </div>
            </div>

            {/* Email Field */}
            <div>
              <label class="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                Email Address <span class="text-indigo-400">*</span>
              </label>
              <div class="relative">
                <Mail class="w-5 h-5 text-slate-500 absolute left-3.5 top-3" />
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="alex@example.com"
                  required
                  class="w-full pl-11 pr-4 py-2.5 rounded-xl glass-input text-white placeholder-slate-500 text-sm"
                />
              </div>
            </div>

            {/* Category & Priority Options */}
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label class="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                  Category
                </label>
                <select
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                  class="w-full px-4 py-2.5 rounded-xl glass-input text-slate-200 text-sm bg-slate-900"
                >
                  <option value="General Inquiry">General Inquiry</option>
                  <option value="Technical Issue">Technical Issue</option>
                  <option value="Billing & Account">Billing & Account</option>
                  <option value="Feature Request">Feature Request</option>
                </select>
              </div>

              <div>
                <label class="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                  Priority Level
                </label>
                <select
                  name="priority"
                  value={formData.priority}
                  onChange={handleChange}
                  class="w-full px-4 py-2.5 rounded-xl glass-input text-slate-200 text-sm bg-slate-900"
                >
                  <option value="low">Low Priority</option>
                  <option value="medium">Medium Priority</option>
                  <option value="high">High Priority</option>
                  <option value="urgent">Urgent</option>
                </select>
              </div>
            </div>

            {/* Message Field */}
            <div>
              <label class="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                Message Description <span class="text-indigo-400">*</span>
              </label>
              <div class="relative">
                <FileText class="w-5 h-5 text-slate-500 absolute left-3.5 top-3" />
                <textarea
                  name="message"
                  value={formData.message}
                  onChange={handleChange}
                  rows={5}
                  placeholder="Describe your issue or message in detail..."
                  required
                  class="w-full pl-11 pr-4 py-2.5 rounded-xl glass-input text-white placeholder-slate-500 text-sm resize-y"
                ></textarea>
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={status.loading}
              class="w-full py-3 px-6 rounded-xl bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 font-semibold text-white text-sm shadow-lg shadow-indigo-600/30 flex items-center justify-center gap-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
            >
              {status.loading ? (
                <>
                  <Loader2 class="w-4 h-4 animate-spin" />
                  <span>Submitting to Supabase...</span>
                </>
              ) : (
                <>
                  <Send class="w-4 h-4" />
                  <span>Submit Support Ticket</span>
                </>
              )}
            </button>
          </form>
        )}
      </div>
    </div>
  )
}
