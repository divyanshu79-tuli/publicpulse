"use client"
import { useEffect, useState, use } from 'react'
import { supabase } from '@/lib/supabaseClient'
import { useNotificationStore, useUserStore } from '@/store/useStore'
import { calculateControversy } from '@/utils/controversyMeter'
import { calculatePercentage } from '@/utils/calculatePercentage'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts'
import { ArrowLeft, Flame, CheckCircle, Trophy, BarChart2 } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import CommentSection from '@/components/CommentSection'

const COLORS = ['#3b82f6', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981']

export default function PollPage({ params }: { params: Promise<{ id: string }> }) {
  const unwrappedParams = use(params)
  const [poll, setPoll] = useState<any>(null)
  const [votes, setVotes] = useState<any[]>([])
  const [session, setSession] = useState<any>(null)
  const [hasVoted, setHasVoted] = useState(false)
  const [prediction, setPrediction] = useState<number | null>(null)
  const [selectedOption, setSelectedOption] = useState<number | null>(null)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)

  const { addNotification } = useNotificationStore()
  const { addCoins } = useUserStore()
  const router = useRouter()

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session)
    })
    fetchPollData()
  }, [])

  const fetchPollData = async () => {
    const { data: pollData, error: pollError } = await supabase
      .from('polls')
      .select('*, users(name)')
      .eq('id', unwrappedParams.id)
      .single()
      
    if (pollError || !pollData) {
      addNotification('error', 'Poll not found')
      router.push('/')
      return
    }
    
    setPoll(pollData)

    const { data: votesData } = await supabase.from('votes').select('*').eq('poll_id', unwrappedParams.id)
    if (votesData) {
      setVotes(votesData)
    }

    const { data: { session: currentSession } } = await supabase.auth.getSession()
    if (currentSession?.user) {
      const userVote = votesData?.find((v: any) => v.user_id === currentSession.user.id)
      if (userVote) {
        setHasVoted(true)
        setSelectedOption(userVote.selected_option)
      }
      
      const { data: predData } = await supabase.from('predictions').select('predicted_option').eq('poll_id', unwrappedParams.id).eq('user_id', currentSession.user.id).single()
      if (predData) setPrediction(predData.predicted_option)
    }
    
    setLoading(false)

    const channel = supabase
      .channel(`poll_votes_${unwrappedParams.id}`)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'votes', filter: `poll_id=eq.${unwrappedParams.id}` }, payload => {
        setVotes(prev => [...prev, payload.new])
      })
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }

  const handlePredict = async (optIndex: number) => {
    if (!session) return addNotification('info', 'Please login to predict')
    if (hasVoted) return addNotification('info', 'Cannot predict after voting')
    
    const { error } = await supabase.from('predictions').insert({
      user_id: session.user.id,
      poll_id: poll.id,
      predicted_option: optIndex
    })
    
    if (error) {
      addNotification('error', 'Prediction failed')
    } else {
      setPrediction(optIndex)
      addNotification('success', 'Prediction locked! Now cast your vote.', { id: 'p', type: 'success', message: '' } as any)
    }
  }

  const handleVote = async (optIndex: number) => {
    if (hasVoted) return
    if (poll.is_private && !session) return addNotification('error', 'Login required for private polls')
      
    setSubmitting(true)
    const newVote = {
      poll_id: poll.id,
      selected_option: optIndex,
      user_id: session?.user?.id || null
    }

    const { error } = await supabase.from('votes').insert(newVote)

    if (error) {
      if (error.code === '23505') {
        addNotification('error', 'You have already voted on this poll')
        setHasVoted(true)
      } else {
        addNotification('error', error.message)
      }
    } else {
      setHasVoted(true)
      setSelectedOption(optIndex)
      addNotification('success', 'Vote cast successfully!')
      
      if (session) {
        const { data: userData } = await supabase.from('users').select('coins').eq('id', session.user.id).single()
        if (userData) {
          await supabase.from('users').update({ coins: userData.coins + 5 }).eq('id', session.user.id)
          addCoins(5)
        }
      }
    }
    setSubmitting(false)
  }

  if (loading || !poll) return <div className="flex justify-center items-center py-40"><div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin"></div></div>

  const totalVotes = votes.length
  const voteDist = poll.options.map((opt: string, idx: number) => {
    const vCount = votes.filter(v => v.selected_option === idx).length
    return { name: opt, value: vCount, percent: calculatePercentage(vCount, totalVotes) }
  })
  
  const controversyScore = calculateControversy(voteDist.map(v => v.value))
  const isExpired = new Date(poll.expires_at) < new Date()
  
  const winningOpt = [...voteDist].sort((a, b) => b.value - a.value)[0]
  const isPredictionCorrect = prediction !== null && winningOpt.name === poll.options[prediction]

  return (
    <div className="max-w-5xl mx-auto space-y-10 py-6">
      <Link href="/" className="inline-flex items-center gap-2 text-muted-foreground hover:text-primary font-bold transition-colors">
        <ArrowLeft className="w-4 h-4" /> Back to Polls
      </Link>

      <div className="glass-card rounded-[2rem] p-8 sm:p-12 shadow-2xl border border-border/60 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-primary via-purple-500 to-secondary"></div>
        <div className="flex flex-col md:flex-row gap-8 justify-between items-start border-b border-border/60 pb-10 mb-10">
          <div className="flex-1">
            <div className="flex items-center gap-4 mb-6">
              <span className="text-xs font-black px-4 py-1.5 rounded-full bg-secondary/15 text-secondary uppercase tracking-widest border border-secondary/20">
                {poll.category}
              </span>
              <span className="text-sm font-semibold text-slate-500 flex items-center gap-1.5">
                <span className="w-6 h-6 rounded-full bg-slate-200 dark:bg-slate-800 flex items-center justify-center text-xs">
                  {poll.users?.name?.charAt(0) || 'A'}
                </span>
                {poll.users?.name || 'Anonymous'}
              </span>
              {isExpired && <span className="text-xs font-black px-4 py-1.5 rounded-full bg-red-100/80 text-red-600 border border-red-200">ENDED</span>}
            </div>
            <h1 className="text-3xl md:text-5xl font-extrabold text-slate-900 dark:text-white leading-tight mb-6 tracking-tight">
              {poll.question}
            </h1>
            <div className="flex flex-wrap gap-2">
              {poll.hashtags?.map((tag: string) => (
                <span key={tag} className="text-sm font-bold text-primary bg-primary/10 px-3 py-1.5 rounded-lg border border-primary/10">#{tag}</span>
              ))}
            </div>
          </div>
          
          <div className="flex md:flex-col gap-4 shrink-0 mt-2 md:mt-0">
            <div className="flex flex-col items-center justify-center bg-gradient-to-br from-orange-50 to-red-50 dark:from-orange-950/40 dark:to-red-950/20 border border-orange-200 dark:border-orange-900 rounded-3xl p-5 min-w-[140px] shadow-sm">
              <div className="bg-white dark:bg-slate-900 p-2 rounded-full shadow-sm mb-2">
                <Flame className="w-7 h-7 text-orange-500" />
              </div>
              <span className="text-3xl font-black text-slate-900 dark:text-white">{controversyScore}%</span>
              <span className="text-xs font-bold uppercase tracking-widest text-orange-600 dark:text-orange-400 mt-1">Controversy</span>
            </div>
          </div>
        </div>

        {/* Voting Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16">
          <div className="space-y-8">
            <div className="flex justify-between items-end border-b border-border/50 pb-3">
               <h2 className="text-xl font-bold text-slate-800 dark:text-slate-200">Cast your vote</h2>
               <span className="text-sm font-bold text-primary bg-primary/10 px-3 py-1 rounded-full">{totalVotes} Total Votes</span>
            </div>
            
            <div className="space-y-4">
              {poll.options.map((opt: string, idx: number) => {
                const isSelected = selectedOption === idx
                return (
                  <button
                    key={idx}
                    disabled={hasVoted || isExpired || submitting}
                    onClick={() => handleVote(idx)}
                    className={`w-full text-left p-5 rounded-2xl border-2 transition-all duration-300 relative overflow-hidden group ${
                      isSelected 
                        ? 'border-primary bg-primary/5 shadow-lg shadow-primary/10 ring-4 ring-primary/20 scale-[1.02]' 
                        : 'border-border bg-white dark:bg-slate-900 hover:border-primary/40 hover:shadow-md disabled:opacity-70 disabled:hover:scale-100 disabled:hover:border-border'
                    }`}
                  >
                    {hasVoted && (
                      <div 
                        className="absolute left-0 top-0 bottom-0 bg-primary/15 transition-all duration-1000 ease-in-out z-0" 
                        style={{ width: `${voteDist[idx].percent}%` }}
                      ></div>
                    )}
                    <div className="relative z-10 flex justify-between items-center">
                      <span className={`font-bold text-lg md:text-xl pr-4 ${isSelected ? 'text-primary' : 'text-slate-800 dark:text-slate-200 group-hover:text-primary transition-colors'}`}>
                        {opt}
                      </span>
                      {hasVoted && (
                        <div className="flex items-center gap-3 bg-white/50 dark:bg-slate-900/50 backdrop-blur-sm px-3 py-1.5 rounded-xl border border-border/50">
                          <span className="font-extrabold text-lg text-slate-900 dark:text-white">{voteDist[idx].percent}%</span>
                          {isSelected && <CheckCircle className="w-5 h-5 text-primary drop-shadow-sm" />}
                        </div>
                      )}
                    </div>
                  </button>
                )
              })}
            </div>

            {!hasVoted && session && prediction === null && (
              <div className="bg-gradient-to-br from-indigo-50 to-blue-50 dark:from-indigo-950/30 dark:to-blue-950/20 border border-indigo-200 dark:border-indigo-900 rounded-3xl p-6 mt-8 shadow-inner">
                <div className="flex items-center gap-3 mb-3 text-indigo-700 dark:text-indigo-400">
                  <div className="bg-indigo-100 dark:bg-indigo-900/50 p-2 rounded-xl">
                    <Trophy className="w-5 h-5 font-black" />
                  </div>
                  <h3 className="font-extrabold text-lg">Prediction Mode</h3>
                </div>
                <p className="text-sm font-medium text-indigo-600/90 dark:text-indigo-400/80 mb-5 leading-relaxed">
                  Predict the winning option before you vote. Earn a special badge and bonus coins if you're right!
                </p>
                <div className="flex flex-wrap gap-2.5">
                  {poll.options.map((opt: string, idx: number) => (
                     <button
                       key={idx}
                       onClick={() => handlePredict(idx)}
                       className="px-4 py-2 text-sm font-bold rounded-xl bg-white dark:bg-slate-800 text-indigo-600 border-2 border-indigo-100 dark:border-indigo-900/50 hover:bg-indigo-50 dark:hover:bg-indigo-900/40 hover:border-indigo-300 dark:hover:border-indigo-700 transition-all shadow-sm hover:shadow active:scale-95"
                     >
                       Predict "{opt}"
                     </button>
                  ))}
                </div>
              </div>
            )}
            
            {prediction !== null && (
              <div className="text-sm font-bold text-indigo-600 dark:text-indigo-400 flex items-center gap-2 bg-indigo-50 dark:bg-indigo-950/20 px-4 py-3 rounded-xl border border-indigo-100 dark:border-indigo-900/50">
                <Trophy className="w-5 h-5 text-amber-500" /> 
                You predicted: <span className="text-slate-900 dark:text-white">{poll.options[prediction]}</span>
                {isExpired && (
                  <span className={`ml-auto px-2 py-1 rounded-md text-xs uppercase tracking-wider ${isPredictionCorrect ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-600'}`}>
                    {isPredictionCorrect ? 'Winner!' : 'Incorrect'}
                  </span>
                )}
              </div>
            )}
          </div>

          <div className="min-h-[400px] flex flex-col p-8 bg-slate-50 dark:bg-slate-900/50 rounded-[2rem] border border-border shadow-inner">
            <h3 className="text-xl font-extrabold mb-8 text-slate-800 dark:text-slate-200 border-b border-border/50 pb-4">Live Statistics</h3>
            {hasVoted ? (
              <div className="flex-1 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={voteDist} layout="vertical" margin={{ top: 0, right: 30, left: 10, bottom: 0 }}>
                    <XAxis type="number" hide />
                    <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontWeight: 700, fontSize: 13}} width={110} />
                    <Tooltip cursor={{fill: 'transparent'}} contentStyle={{borderRadius: '16px', border: 'none', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)', fontWeight: 'bold'}} />
                    <Bar dataKey="percent" radius={[0, 12, 12, 0]} barSize={36} animationDuration={1500}>
                      {voteDist.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center text-center text-muted-foreground bg-white dark:bg-slate-900/80 rounded-2xl border border-dashed border-border m-2">
                <div className="bg-slate-100 dark:bg-slate-800 p-4 rounded-full mb-4">
                  <BarChart2 className="w-10 h-10 text-slate-400 dark:text-slate-500" />
                </div>
                <p className="font-bold text-lg text-slate-700 dark:text-slate-300">Vote to unlock statistics</p>
                <p className="text-sm mt-2 max-w-[200px]">Results are hidden until you cast your vote to avoid bias.</p>
              </div>
            )}
          </div>
        </div>
      </div>

      <CommentSection pollId={unwrappedParams.id} session={session} />
    </div>
  )
}
