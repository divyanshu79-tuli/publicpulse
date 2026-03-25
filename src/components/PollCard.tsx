import Link from 'next/link'
import { BarChart2, Clock, Lock } from 'lucide-react'
import { timeAgo } from '@/utils/timeAgo'

export function PollCard({ poll }: { poll: any }) {
  const isExpired = new Date(poll.expires_at) < new Date()
  
  return (
    <Link href={`/poll/${poll.id}`} className="block group h-full">
      <div className="glass-card rounded-2xl p-6 transition-all duration-300 hover:shadow-xl hover:border-primary/40 hover:-translate-y-1 h-full flex flex-col relative overflow-hidden bg-white/50 dark:bg-slate-900/50">
        <div className="flex justify-between items-start mb-5 h-8">
          <span className="text-xs font-bold px-3 py-1.5 rounded-full bg-secondary/15 text-secondary dark:bg-secondary/25 dark:text-purple-300 uppercase tracking-widest border border-secondary/20">
            {poll.category || 'General'}
          </span>
          <div className="flex gap-2">
            {poll.is_private && <Lock className="w-4 h-4 text-slate-400 mt-1" />}
            <div className={`flex items-center gap-1.5 text-xs font-bold px-2.5 py-1.5 rounded-lg border ${
              isExpired 
                ? 'bg-rose-50 text-rose-600 border-rose-200 dark:bg-rose-950/40 dark:border-rose-900 dark:text-rose-400' 
                : 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:border-emerald-900 dark:text-emerald-400'
            }`}>
              <Clock className="w-3.5 h-3.5" />
              {isExpired ? 'Ended' : timeAgo(poll.created_at)}
            </div>
          </div>
        </div>
        
        <h3 className="text-xl leading-tight font-bold group-hover:bg-clip-text group-hover:text-transparent group-hover:bg-gradient-to-r group-hover:from-primary group-hover:to-secondary transition-all flex-1 mb-5 text-slate-800 dark:text-slate-100 flex items-center h-16">
          <span className="line-clamp-2">{poll.question}</span>
        </h3>
        
        <div className="mt-auto border-t border-border/60 pt-4 flex items-center justify-between text-slate-500 dark:text-slate-400 text-sm">
          <div className="flex items-center gap-1.5 font-medium bg-slate-100 dark:bg-slate-800 px-2.5 py-1 rounded-md">
            <BarChart2 className="w-4 h-4" />
            <span>{poll.options?.length || 0} Options</span>
          </div>
          
          {poll.hashtags && poll.hashtags.length > 0 && (
            <div className="flex gap-1.5 flex-wrap justify-end">
              {poll.hashtags.slice(0, 2).map((tag: string) => (
                <span key={tag} className="text-xs font-medium text-slate-500 dark:text-slate-400 before:content-['#'] hover:text-primary transition-colors cursor-pointer">
                  {tag}
                </span>
              ))}
              {poll.hashtags.length > 2 && <span className="text-xs font-medium text-slate-400">+{poll.hashtags.length - 2}</span>}
            </div>
          )}
        </div>
      </div>
    </Link>
  )
}
