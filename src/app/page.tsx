"use client"
import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabaseClient'
import { PollCard } from '@/components/PollCard'
import { useNotificationStore } from '@/store/useStore'
import { Filter, Zap, TrendingUp, Clock, Dices, Search } from 'lucide-react'

export default function Home() {
  const [polls, setPolls] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<'new' | 'trending' | 'controversial'>('new')
  const { addNotification } = useNotificationStore()

  useEffect(() => {
    fetchPolls()
  }, [filter])

  const fetchPolls = async () => {
    setLoading(true)
    let query = supabase.from('polls').select('*').eq('is_private', false)
    
    if (filter === 'new') {
      query = query.order('created_at', { ascending: false })
    } else if (filter === 'trending') {
      query = query.order('created_at', { ascending: false })
    }

    const { data, error } = await query
    
    if (error) {
      addNotification('error', 'Failed to fetch polls.')
    } else {
      setPolls(data || [])
    }
    setLoading(false)
  }

  return (
    <div className="space-y-12 pb-10 max-w-7xl mx-auto">
      <section className="text-center space-y-6 pt-16 pb-12 px-4 relative">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-primary/20 blur-[100px] rounded-full pointer-events-none -z-10"></div>
        <div className="absolute top-1/2 right-1/4 -translate-y-1/2 w-48 h-48 bg-secondary/20 blur-[80px] rounded-full pointer-events-none -z-10"></div>
        
        <h1 className="text-5xl md:text-6xl lg:text-7xl font-extrabold bg-clip-text text-transparent bg-gradient-to-br from-slate-900 via-primary to-secondary dark:from-white dark:via-blue-400 dark:to-purple-500 animate-in fade-in slide-in-from-bottom-4 duration-1000 tracking-tight leading-tight">
          The Pulse of the <br className="hidden sm:block"/> Public
        </h1>
        <p className="text-lg md:text-xl text-slate-600 dark:text-slate-400 max-w-2xl mx-auto font-medium leading-relaxed">
          Create instantly shareable polls, vote on trending topics, and explore what the world is really thinking entirely in real-time.
        </p>
        <div className="flex justify-center pt-4">
           <div className="flex items-center w-full max-w-lg relative group">
             <Search className="absolute left-4 w-5 h-5 text-slate-400 group-focus-within:text-primary transition-colors" />
             <input type="text" placeholder="Search polls, categories or hashtags..." className="w-full pl-12 pr-4 py-4 rounded-full border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/80 shadow-sm focus:shadow-md focus:ring-2 focus:ring-primary/50 outline-none transition-all text-sm md:text-base font-medium placeholder:font-normal placeholder:text-slate-400" />
             <button className="absolute right-2 px-4 py-2 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-full text-sm font-semibold hover:bg-primary dark:hover:bg-primary transition-colors">Search</button>
           </div>
        </div>
      </section>

      <div className="flex flex-col md:flex-row items-center justify-between gap-5 px-4 sm:px-0">
        <div className="flex items-center gap-2 p-1.5 bg-slate-100/80 dark:bg-slate-800/80 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-inner overflow-x-auto w-full md:w-auto scrollbar-hide">
          <button 
            onClick={() => setFilter('new')}
            className={`flex items-center gap-2 px-6 py-2.5 rounded-xl font-bold text-sm transition-all whitespace-nowrap ${filter === 'new' ? 'bg-white dark:bg-slate-900 text-primary shadow-sm ring-1 ring-slate-200 dark:ring-slate-700' : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'}`}
          >
            <Clock className="w-4 h-4" /> New
          </button>
          <button 
            onClick={() => setFilter('trending')}
            className={`flex items-center gap-2 px-6 py-2.5 rounded-xl font-bold text-sm transition-all whitespace-nowrap ${filter === 'trending' ? 'bg-white dark:bg-slate-900 text-orange-500 shadow-sm ring-1 ring-slate-200 dark:ring-slate-700' : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'}`}
          >
            <TrendingUp className="w-4 h-4" /> Trending
          </button>
          <button 
            onClick={() => setFilter('controversial')}
            className={`flex items-center gap-2 px-6 py-2.5 rounded-xl font-bold text-sm transition-all whitespace-nowrap ${filter === 'controversial' ? 'bg-white dark:bg-slate-900 text-red-500 shadow-sm ring-1 ring-slate-200 dark:ring-slate-700' : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'}`}
          >
            <Zap className="w-4 h-4 hover:fill-current" /> Controversial
          </button>
        </div>
        
        <button 
          onClick={() => {
            if(polls.length > 0) {
              const randPoll = polls[Math.floor(Math.random() * polls.length)]
              window.location.href = '/poll/' + randPoll.id
            }
          }}
          className="flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-2xl font-bold text-sm bg-gradient-to-r from-emerald-400 to-teal-500 hover:from-emerald-500 hover:to-teal-600 text-white transition-all shadow-lg shadow-emerald-500/25 w-full md:w-auto hover:shadow-emerald-500/40 hover:-translate-y-0.5 active:scale-95 group"
        >
          <Dices className="w-5 h-5 group-hover:rotate-12 transition-transform" /> Random Poll
        </button>
      </div>

      <div className="px-4 sm:px-0">
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="h-56 rounded-3xl bg-slate-100 dark:bg-slate-800 animate-pulse border border-slate-200 dark:border-slate-700"></div>
            ))}
          </div>
        ) : polls.length === 0 ? (
          <div className="text-center py-24 px-4 glass-card rounded-3xl border border-dashed border-slate-300 dark:border-slate-700">
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-slate-100 dark:bg-slate-800 mb-6 text-slate-400 ring-8 ring-slate-50/50 dark:ring-slate-900/50">
              <Filter className="w-8 h-8" />
            </div>
            <h3 className="text-2xl font-bold mb-3 text-slate-800 dark:text-slate-100">No polls found</h3>
            <p className="text-slate-500 dark:text-slate-400 max-w-md mx-auto mb-8 font-medium">It looks like it's quiet right now. Break the ice and create the first poll in this category!</p>
            <button onClick={() => window.location.href = '/create'} className="bg-primary hover:bg-primary-hover text-white px-6 py-3 rounded-xl font-bold transition-colors shadow-lg shadow-primary/30 hover:-translate-y-0.5 transform">Create New Poll</button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {polls.map((poll) => (
              <PollCard key={poll.id} poll={poll} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
