"use client"
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabaseClient'
import { useUserStore } from '@/store/useStore'
import { BarChart2, Home, PlusCircle, User, Coins, LogOut } from 'lucide-react'

export default function Navbar() {
  const router = useRouter()
  const { coins, setCoins } = useUserStore()
  const [session, setSession] = useState<any>(null)

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session)
      if (session) fetchUserData(session.user.id)
    })

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session)
      if (session) fetchUserData(session.user.id)
    })

    return () => subscription.unsubscribe()
  }, [])

  const fetchUserData = async (userId: string) => {
    const { data } = await supabase.from('users').select('coins').eq('id', userId).single()
    if (data) {
      setCoins(data.coins)
    }
  }

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.push('/login')
  }

  return (
    <nav className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center space-x-2">
          <BarChart2 className="w-7 h-7 text-primary" />
          <span className="font-bold text-xl tracking-tight hidden sm:inline-block text-gradient">PublicPulse</span>
        </Link>

        <div className="flex items-center space-x-4 md:space-x-6">
          <Link href="/" className="text-muted-foreground hover:text-foreground transition-colors flex items-center gap-1.5 focus:outline-none focus:ring-2 focus:ring-primary rounded-md p-1">
            <Home className="w-5 h-5" /> <span className="hidden sm:inline-block font-medium">Home</span>
          </Link>
          <Link href="/create" className="text-muted-foreground hover:text-foreground transition-colors flex items-center gap-1.5 focus:outline-none focus:ring-2 focus:ring-primary rounded-md p-1">
            <PlusCircle className="w-5 h-5" /> <span className="hidden sm:inline-block font-medium">Create Poll</span>
          </Link>

          {session ? (
            <div className="flex items-center gap-3 md:gap-4 border-l border-border pl-4">
              <div className="flex flex-col items-center justify-center">
                <div className="flex items-center gap-1.5 text-sm font-semibold bg-amber-100 dark:bg-amber-900/30 text-amber-600 dark:text-amber-500 px-3 py-1 rounded-full shrink-0 shadow-sm border border-amber-200 dark:border-amber-900/50">
                  <Coins className="w-4 h-4" />
                  <span>{coins}</span>
                </div>
              </div>
              <Link href="/profile" className="text-muted-foreground hover:text-primary transition-colors focus:outline-none focus:ring-2 focus:ring-primary rounded-full p-1" aria-label="Profile">
                <User className="w-5 h-5 md:w-6 md:h-6" />
              </Link>
              <button onClick={handleLogout} className="text-muted-foreground hover:text-red-500 transition-colors focus:outline-none focus:ring-2 focus:ring-red-500 rounded-full p-1" aria-label="Log out">
                <LogOut className="w-5 h-5 md:w-6 md:h-6" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2 md:gap-3 border-l border-border pl-4">
              <Link href="/login" className="text-sm font-medium text-foreground hover:text-primary transition-colors px-2 py-2">
                Log in
              </Link>
              <Link href="/signup" className="text-sm font-medium bg-primary text-primary-foreground hover:bg-primary/90 px-4 py-2 rounded-md transition-colors shadow-sm focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 dark:focus:ring-offset-background">
                Sign up
              </Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  )
}
