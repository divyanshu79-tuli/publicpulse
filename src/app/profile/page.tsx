"use client"
import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabaseClient'
import { useNotificationStore } from '@/store/useStore'
import { PollCard } from '@/components/PollCard'
import { Trophy, Coins, Award, User, BarChart2, PlusCircle } from 'lucide-react'

export default function ProfilePage() {
  const [session, setSession] = useState<any>(null)
  const [profile, setProfile] = useState<any>(null)
  const [myPolls, setMyPolls] = useState<any[]>([])
  const [stats, setStats] = useState({ totalVotes: 0, predictionsWon: 0 })
  const [loading, setLoading] = useState(true)
  const { addNotification } = useNotificationStore()

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) {
        setSession(session)
        fetchData(session.user.id)
      } else {
        setLoading(false)
      }
    })
  }, [])

  const fetchData = async (userId: string) => {
    const { data: userData } = await supabase.from('users').select('*').eq('id', userId).single()
    if (userData) setProfile(userData)

    const { data: pollsData } = await supabase.from('polls').select('*').eq('user_id', userId).order('created_at', { ascending: false })
    if (pollsData) setMyPolls(pollsData)

    const { count: votesCount } = await supabase.from('votes').select('*', { count: 'exact', head: true }).eq('user_id', userId)
    
    setStats({ totalVotes: votesCount || 0, predictionsWon: 0 }) 
    
    setLoading(false)
  }

  if (loading) return <div className="flex justify-center items-center py-40"><div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin"></div></div>
  if (!session) return <div className="text-center py-40 text-2xl font-bold text-slate-400">Please log in to view your profile</div>

  const badges = []
  if (myPolls.length >= 1) badges.push({ name: 'First Poll', icon: <PlusCircle className="w-5 h-5" />, color: 'bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400 border-blue-200 dark:border-blue-900' })
  if (myPolls.length >= 5) badges.push({ name: 'Top Creator', icon: <Award className="w-5 h-5" />, color: 'bg-purple-100 text-purple-600 dark:bg-purple-900/30 dark:text-purple-400 border-purple-200 dark:border-purple-900' })
  if (stats.totalVotes >= 1) badges.push({ name: 'Civic Duty', icon: <User className="w-5 h-5" />, color: 'bg-emerald-100 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400 border-emerald-200 dark:border-emerald-900' })
  if (stats.totalVotes >= 10) badges.push({ name: 'Active Voter', icon: <BarChart2 className="w-5 h-5" />, color: 'bg-indigo-100 text-indigo-600 dark:bg-indigo-900/30 dark:text-indigo-400 border-indigo-200 dark:border-indigo-900' })

  return (
    <div className="max-w-6xl mx-auto space-y-12 py-8 px-4 sm:px-0">
      <div className="glass-card rounded-[2.5rem] p-8 sm:p-12 shadow-2xl border border-border/50 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-primary/10 blur-[100px] rounded-full pointer-events-none -z-10"></div>
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-secondary/10 blur-[80px] rounded-full pointer-events-none -z-10"></div>
        
        <div className="flex flex-col md:flex-row items-center gap-10 border-b border-border/60 pb-12 relative z-10">
          <div className="w-36 h-36 rounded-full bg-gradient-to-br from-primary via-purple-500 to-secondary flex items-center justify-center p-1.5 shadow-xl shadow-primary/20">
            <div className="w-full h-full bg-white dark:bg-slate-900 rounded-full flex items-center justify-center">
              <span className="text-6xl font-black bg-clip-text text-transparent bg-gradient-to-br from-primary to-secondary">
                {profile?.name?.charAt(0) || 'U'}
              </span>
            </div>
          </div>
          <div className="text-center md:text-left flex-1">
            <h1 className="text-4xl md:text-5xl font-black mb-3 text-slate-900 dark:text-white">{profile?.name || 'User'}</h1>
            <p className="text-muted-foreground font-medium flex items-center justify-center md:justify-start gap-2 mb-8 text-lg">
              {profile?.email}
            </p>
            
            <div className="flex flex-wrap justify-center md:justify-start gap-5">
              <div className="flex items-center gap-4 bg-amber-50/80 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/50 px-6 py-4 rounded-3xl shadow-sm">
                <div className="bg-amber-100 dark:bg-amber-900/50 p-2.5 rounded-2xl">
                  <Coins className="w-7 h-7 text-amber-500" />
                </div>
                <div>
                  <div className="text-3xl font-black text-amber-600 dark:text-amber-500">{profile?.coins || 0}</div>
                  <div className="text-xs font-bold uppercase tracking-widest text-amber-600/70 dark:text-amber-500/70">Total Coins</div>
                </div>
              </div>

              <div className="flex items-center gap-4 bg-blue-50/80 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-900/50 px-6 py-4 rounded-3xl shadow-sm">
                <div className="bg-blue-100 dark:bg-blue-900/50 p-2.5 rounded-2xl">
                  <BarChart2 className="w-7 h-7 text-blue-500" />
                </div>
                <div>
                  <div className="text-3xl font-black text-blue-600 dark:text-blue-500">{stats.totalVotes}</div>
                  <div className="text-xs font-bold uppercase tracking-widest text-blue-600/70 dark:text-blue-500/70">Votes Cast</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-12 relative z-10">
          <h2 className="text-2xl font-extrabold mb-8 flex items-center gap-3 text-slate-800 dark:text-slate-200">
            <Trophy className="w-7 h-7 text-primary" /> Your Achieved Badges
          </h2>
          {badges.length > 0 ? (
            <div className="flex flex-wrap gap-4">
              {badges.map((b, i) => (
                <div key={i} className={`flex items-center justify-center gap-2.5 px-6 py-4 rounded-2xl border font-bold ${b.color} shadow-sm shrink-0 transition-transform hover:-translate-y-1`}>
                  {b.icon} {b.name}
                </div>
              ))}
            </div>
          ) : (
             <div className="text-slate-500 font-medium bg-slate-50/50 dark:bg-slate-900/30 py-8 rounded-2xl border border-dashed border-border text-center">
               Interact with polls, cast votes, and create content to unlock your first badges!
             </div>
          )}
        </div>
      </div>

      <div className="pt-4">
        <h2 className="text-3xl font-black mb-8 px-2 flex items-center justify-between text-slate-900 dark:text-white">
          <span>My Polls <span className="text-muted-foreground text-2xl font-bold">({myPolls.length})</span></span>
        </h2>
        {myPolls.length === 0 ? (
          <div className="text-center py-20 bg-slate-50/50 dark:bg-slate-900/30 rounded-3xl border border-dashed border-border/80">
            <h3 className="text-2xl font-bold mb-3 text-slate-800 dark:text-slate-200">No polls created yet</h3>
            <p className="text-muted-foreground font-medium mb-6">Start engaging with the community by creating your first poll.</p>
            <button onClick={() => window.location.href='/create'} className="bg-primary hover:bg-primary-hover text-white px-6 py-3 rounded-xl font-bold shadow-md shadow-primary/20 hover:-translate-y-0.5 transition-all">Create Poll</button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {myPolls.map((poll) => (
              <PollCard key={poll.id} poll={poll} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
