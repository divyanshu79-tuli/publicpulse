"use client"
import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabaseClient'
import { Trophy, Coins, Medal, Star } from 'lucide-react'

export default function LeaderboardPage() {
  const [leaders, setLeaders] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchLeaders = async () => {
      const { data, error } = await supabase
        .from('users')
        .select('id, name, coins')
        .order('coins', { ascending: false })
        .limit(50)
        
      if (!error && data) {
        setLeaders(data)
      }
      setLoading(false)
    }

    fetchLeaders()
  }, [])

  if (loading) return <div className="flex justify-center py-40"><div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin"></div></div>

  return (
    <div className="max-w-4xl mx-auto py-12 px-4 sm:px-0">
      <div className="text-center space-y-5 mb-14 relative z-10">
        <div className="inline-flex items-center justify-center p-5 bg-amber-100 dark:bg-amber-900/30 rounded-full mb-3 shadow-inner">
          <Trophy className="w-14 h-14 text-amber-500 drop-shadow-sm" />
        </div>
        <h1 className="text-5xl md:text-6xl font-black bg-clip-text text-transparent bg-gradient-to-br from-amber-400 via-orange-500 to-red-500 tracking-tight">
          Global Leaderboard
        </h1>
        <p className="text-lg md:text-xl text-slate-600 dark:text-slate-400 max-w-2xl mx-auto font-medium leading-relaxed">
          Create popular polls, cast accurate predictions, and earn votes to climb the ranks and become a top contributor.
        </p>
      </div>

      <div className="glass-card rounded-[2.5rem] p-4 sm:p-10 shadow-2xl border border-border/60 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-amber-400/10 blur-[100px] rounded-full pointer-events-none -z-10"></div>
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-orange-400/10 blur-[100px] rounded-full pointer-events-none -z-10"></div>
        
        <div className="space-y-4 relative z-10">
          <div className="hidden md:flex items-center px-8 py-4 text-xs font-black uppercase tracking-widest text-slate-400 border-b border-border/60 mb-4">
            <div className="w-24 text-center">Rank</div>
            <div className="flex-1 pl-4">Creator</div>
            <div className="w-40 text-right pr-4">Coins Earned</div>
          </div>

          {leaders.map((user, idx) => (
            <div 
              key={user.id} 
              className={`flex items-center p-4 md:px-8 md:py-6 rounded-3xl transition-all duration-300 hover:bg-white/80 dark:hover:bg-slate-800/80 border ${
                idx === 0 ? 'bg-amber-50/90 dark:bg-amber-950/30 border-amber-200 dark:border-amber-900 shadow-lg shadow-amber-500/10 md:scale-[1.02] my-6' : 
                idx === 1 ? 'bg-slate-50/90 dark:bg-slate-800/40 border-slate-200/80 dark:border-slate-700/80 shadow-md my-4' :
                idx === 2 ? 'bg-orange-50/90 dark:bg-orange-950/30 border-orange-200/80 dark:border-orange-900/80 shadow-sm my-4' : 
                'bg-white/50 dark:bg-slate-900/30 border-border/50 hover:shadow-sm hover:border-primary/20'
              }`}
            >
              <div className="w-16 md:w-24 flex justify-center text-2xl md:text-3xl font-black">
                {idx === 0 ? <Medal className="w-10 h-10 text-amber-500 drop-shadow-md pb-1" /> :
                 idx === 1 ? <Medal className="w-9 h-9 text-slate-400 drop-shadow-md pb-1" /> :
                 idx === 2 ? <Medal className="w-8 h-8 text-orange-400 drop-shadow-md pb-1" /> :
                 <span className="text-slate-400 dark:text-slate-500">#{idx + 1}</span>}
              </div>
              
              <div className="flex-1 flex items-center gap-5 pl-2 md:pl-4">
                <div className={`w-12 h-12 md:w-14 md:h-14 rounded-full flex items-center justify-center font-bold text-xl shadow-inner ${
                  idx === 0 ? 'bg-gradient-to-br from-amber-400 to-orange-500 text-white' : 
                  idx === 1 ? 'bg-gradient-to-br from-slate-300 to-slate-400 text-slate-800' :
                  idx === 2 ? 'bg-gradient-to-br from-orange-300 to-orange-400 text-amber-900' :
                  'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-border'
                }`}>
                  {user.name?.charAt(0).toUpperCase() || 'U'}
                </div>
                <div className="font-bold text-lg md:text-xl text-slate-900 dark:text-slate-100 flex items-center gap-2">
                  {user.name || 'Anonymous Creator'}
                  {idx === 0 && <Star className="w-5 h-5 text-amber-500 fill-amber-500 drop-shadow-sm" />}
                </div>
              </div>
              
              <div className="w-32 md:w-40 flex items-center justify-end gap-2.5 pr-2 md:pr-4">
                <span className={`font-black text-2xl md:text-3xl tracking-tight ${idx === 0 ? 'text-amber-600 dark:text-amber-500' : 'text-slate-700 dark:text-slate-300'}`}>
                  {user.coins}
                </span>
                <Coins className={`w-6 h-6 md:w-7 md:h-7 ${idx === 0 ? 'text-amber-500' : 'text-amber-500/80 dark:text-amber-600'}`} />
              </div>
            </div>
          ))}

          {leaders.length === 0 && (
            <div className="text-center py-24 text-muted-foreground font-medium bg-slate-50/50 dark:bg-slate-900/30 rounded-3xl border border-dashed border-border">
              <Trophy className="w-12 h-12 text-slate-300 dark:text-slate-700 mx-auto mb-4" />
              <p className="text-lg text-slate-500">No leading contributors yet. Be the first to earn coins!</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
