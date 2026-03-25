"use client"
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabaseClient'
import { useNotificationStore, useUserStore } from '@/store/useStore'
import { Plus, Trash2, Calendar, Tags, Folder, HelpCircle, Lock, Unlock } from 'lucide-react'

export default function CreatePollPage() {
  const router = useRouter()
  const { addNotification } = useNotificationStore()
  const { addCoins } = useUserStore()
  
  const [session, setSession] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  
  const [question, setQuestion] = useState('')
  const [options, setOptions] = useState([{ id: 1, text: '' }, { id: 2, text: '' }])
  const [category, setCategory] = useState('General')
  const [hashtags, setHashtags] = useState('')
  const [isPrivate, setIsPrivate] = useState(false)
  const [expiry, setExpiry] = useState('24') // hours

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!session) {
        addNotification('info', 'Please log in to create a poll.')
        router.push('/login')
      } else {
        setSession(session)
        setLoading(false)
      }
    })
  }, [addNotification, router])

  const addOption = () => {
    if (options.length < 5) {
      setOptions([...options, { id: Date.now(), text: '' }])
    }
  }

  const removeOption = (id: number) => {
    if (options.length > 2) {
      setOptions(options.filter(opt => opt.id !== id))
    }
  }

  const updateOption = (id: number, text: string) => {
    setOptions(options.map(opt => opt.id === id ? { ...opt, text } : opt))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!question.trim()) return addNotification('error', 'Question is required')
    const validOptions = options.filter(o => o.text.trim())
    if (validOptions.length < 2) return addNotification('error', 'At least 2 options are required')
      
    setSubmitting(true)
    
    const expiryDate = new Date()
    expiryDate.setHours(expiryDate.getHours() + parseInt(expiry))
    
    const tagsArray = hashtags.split(',').map(t => t.trim().replace('#', '')).filter(Boolean)

    const newPoll = {
      question,
      options: validOptions.map(o => o.text.trim()),
      category,
      hashtags: tagsArray,
      user_id: session?.user?.id,
      is_private: isPrivate,
      expires_at: expiryDate.toISOString()
    }

    const { data, error } = await supabase.from('polls').insert(newPoll).select().single()

    if (error) {
      addNotification('error', 'Failed to create poll.')
      console.error(error)
    } else {
      const { data: userData } = await supabase.from('users').select('coins').eq('id', session.user.id).single()
      if (userData) {
        const newCoins = userData.coins + 10
        await supabase.from('users').update({ coins: newCoins }).eq('id', session.user.id)
        addCoins(10)
      }
      
      addNotification('success', 'Poll created successfully! +10 Coins')
      router.push(`/poll/${data.id}`)
    }
    setSubmitting(false)
  }

  if (loading) return <div className="flex justify-center items-center py-40"><div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin"></div></div>

  return (
    <div className="max-w-3xl mx-auto py-8">
      <div className="glass-card rounded-3xl p-6 sm:p-10 shadow-xl border border-border/50">
        <div className="mb-10 text-center">
          <h1 className="text-3xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-primary to-secondary mb-2">Create a New Poll</h1>
          <p className="text-muted-foreground text-sm sm:text-base">Ask the community and get real-time feedback</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">
          <div className="space-y-3">
            <label className="flex items-center gap-2 text-sm font-semibold text-slate-800 dark:text-slate-200 ml-1">
              <HelpCircle className="w-5 h-5 text-primary" /> Your Question
            </label>
            <input
              type="text"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              className="w-full px-5 py-4 bg-white dark:bg-slate-900 border border-border rounded-xl focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all shadow-sm text-lg font-medium placeholder:font-normal placeholder:text-muted-foreground"
              placeholder="What's on your mind?"
            />
          </div>

          <div className="space-y-4 bg-muted/30 p-6 rounded-2xl border border-border/50">
            <label className="block text-sm font-semibold text-slate-800 dark:text-slate-200 mb-2">
              Poll Options (2-5)
            </label>
            {options.map((option, index) => (
              <div key={option.id} className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-sm shrink-0">
                  {index + 1}
                </div>
                <input
                  type="text"
                  value={option.text}
                  onChange={(e) => updateOption(option.id, e.target.value)}
                  className="flex-1 px-4 py-3 bg-white dark:bg-slate-900 border border-border rounded-xl focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all shadow-sm"
                  placeholder={`Option ${index + 1}`}
                />
                {options.length > 2 && (
                  <button
                    type="button"
                    onClick={() => removeOption(option.id)}
                    className="p-3 text-red-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-xl transition-colors focus:outline-none focus:ring-2 focus:ring-red-500"
                    aria-label="Remove option"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                )}
              </div>
            ))}
            
            {options.length < 5 && (
              <button
                type="button"
                onClick={addOption}
                className="mt-4 flex items-center gap-2 text-sm font-medium text-primary hover:text-primary-hover px-4 py-2 rounded-lg hover:bg-primary/5 transition-colors focus:outline-none focus:ring-2 focus:ring-primary"
              >
                <Plus className="w-4 h-4" /> Add Option
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="space-y-3">
              <label className="flex items-center gap-2 text-sm font-semibold text-slate-800 dark:text-slate-200 ml-1">
                <Folder className="w-5 h-5 text-secondary" /> Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-4 py-3 bg-white dark:bg-slate-900 border border-border rounded-xl focus:ring-2 focus:ring-primary outline-none appearance-none cursor-pointer shadow-sm"
              >
                {['General', 'Tech', 'Politics', 'Entertainment', 'Sports', 'Science'].map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>

            <div className="space-y-3">
              <label className="flex items-center gap-2 text-sm font-semibold text-slate-800 dark:text-slate-200 ml-1">
                <Calendar className="w-5 h-5 text-amber-500" /> Duration
              </label>
              <select
                value={expiry}
                onChange={(e) => setExpiry(e.target.value)}
                className="w-full px-4 py-3 bg-white dark:bg-slate-900 border border-border rounded-xl focus:ring-2 focus:ring-primary outline-none appearance-none cursor-pointer shadow-sm"
              >
                <option value="12">12 Hours</option>
                <option value="24">1 Day</option>
                <option value="72">3 Days</option>
                <option value="168">1 Week</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2 border-t border-border">
            <div className="space-y-3">
              <label className="flex items-center gap-2 text-sm font-semibold text-slate-800 dark:text-slate-200 ml-1">
                <Tags className="w-5 h-5 text-emerald-500" /> Hashtags
              </label>
              <input
                type="text"
                value={hashtags}
                onChange={(e) => setHashtags(e.target.value)}
                className="w-full px-4 py-3 bg-white dark:bg-slate-900 border border-border rounded-xl focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all shadow-sm"
                placeholder="tech, future, ai (comma separated)"
              />
            </div>

            <div className="space-y-3">
              <label className="block text-sm font-semibold text-slate-800 dark:text-slate-200 ml-1 mb-2">
                Privacy
              </label>
              <button
                type="button"
                onClick={() => setIsPrivate(!isPrivate)}
                className={`w-full flex items-center justify-center gap-3 px-4 py-3 rounded-xl border transition-all ${
                  isPrivate 
                    ? 'bg-slate-800 border-slate-700 text-white dark:bg-slate-800/80 shadow-md' 
                    : 'bg-white border-border text-slate-700 dark:bg-slate-900 dark:text-slate-300'
                }`}
              >
                {isPrivate ? <Lock className="w-5 h-5" /> : <Unlock className="w-5 h-5" />}
                {isPrivate ? 'Private Poll (Link only)' : 'Public Poll (Visible to all)'}
              </button>
            </div>
          </div>

          <div className="pt-6">
            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-gradient-to-r from-primary to-secondary hover:from-primary-hover hover:to-secondary text-white font-bold py-4 rounded-xl flex items-center justify-center gap-2 transition-all disabled:opacity-70 disabled:cursor-not-allowed shadow-lg shadow-primary/30 hover:shadow-primary/50 text-lg hover:-translate-y-0.5"
            >
              {submitting ? (
                <span className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                'Publish Poll'
              )}
            </button>
            <p className="text-center text-xs text-slate-500 dark:text-slate-400 mt-4 font-medium">Creating a poll will earn you +10 coins ✨</p>
          </div>
        </form>
      </div>
    </div>
  )
}
