"use client"
import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabaseClient'
import { useNotificationStore } from '@/store/useStore'
import { MessageSquare, Send } from 'lucide-react'

export default function CommentSection({ pollId, session }: { pollId: string, session: any }) {
  const [comments, setComments] = useState<any[]>([])
  const [newComment, setNewComment] = useState('')
  const [loading, setLoading] = useState(false)
  const { addNotification } = useNotificationStore()

  useEffect(() => {
    fetchComments()
  }, [])

  const fetchComments = async () => {
    const { data, error } = await supabase
      .from('comments')
      .select('*, users(name)')
      .eq('poll_id', pollId)
      .order('created_at', { ascending: false })
      
    if (!error && data) {
      setComments(data)
    }
  }

  const handlePost = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newComment.trim()) return
    if (!session) return addNotification('info', 'Please login to comment')
      
    setLoading(true)
    const { data, error } = await supabase.from('comments').insert({
      poll_id: pollId,
      user_id: session.user.id,
      text: newComment.trim()
    }).select('*, users(name)').single()
    
    if (error) {
      addNotification('error', 'Failed to post comment')
    } else {
      setComments([data, ...comments])
      setNewComment('')
      addNotification('success', 'Comment posted!')
    }
    setLoading(false)
  }

  return (
    <div className="glass-card rounded-3xl p-6 sm:p-10 shadow-lg border border-border/50">
      <div className="flex items-center gap-3 mb-8">
        <MessageSquare className="w-6 h-6 text-primary" />
        <h2 className="text-2xl font-bold">Discussion</h2>
        <span className="bg-primary/10 text-primary font-bold px-3 py-1 rounded-full text-sm">{comments.length}</span>
      </div>

      <form onSubmit={handlePost} className="relative mb-10">
        <textarea
          value={newComment}
          onChange={(e) => setNewComment(e.target.value)}
          placeholder="Share your thoughts..."
          className="w-full bg-white dark:bg-slate-900 border border-border rounded-xl px-5 py-4 pt-4 pr-16 focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all shadow-sm resize-none min-h-[120px]"
        />
        <button
          type="submit"
          disabled={loading || !newComment.trim()}
          className="absolute bottom-4 right-4 bg-primary hover:bg-primary-hover text-white p-3 rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-md"
        >
          {loading ? <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin inline-block" /> : <Send className="w-5 h-5" />}
        </button>
      </form>

      <div className="space-y-6">
        {comments.map((comment) => (
          <div key={comment.id} className="flex gap-4">
            <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center font-bold text-primary shrink-0">
              {comment.users?.name?.charAt(0).toUpperCase() || 'A'}
            </div>
            <div className="flex-1 bg-white dark:bg-slate-900/50 p-4 rounded-2xl rounded-tl-sm border border-border/60">
              <div className="flex justify-between items-center mb-2">
                <span className="font-bold text-sm text-slate-800 dark:text-slate-200">{comment.users?.name || 'Anonymous'}</span>
                <span className="text-xs text-muted-foreground">{new Date(comment.created_at).toLocaleDateString()}</span>
              </div>
              <p className="text-slate-600 dark:text-slate-300 text-sm leading-relaxed">{comment.text}</p>
            </div>
          </div>
        ))}
        {comments.length === 0 && (
          <div className="text-center py-8 text-muted-foreground italic">
            No comments yet. Be the first to start the conversation!
          </div>
        )}
      </div>
    </div>
  )
}
