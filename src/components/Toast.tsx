"use client"
import { useNotificationStore } from '@/store/useStore'
import { XCircle, CheckCircle, Info, X } from 'lucide-react'

export default function Toast() {
  const { notifications, removeNotification } = useNotificationStore()

  if (notifications.length === 0) return null

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 pointer-events-none">
      {notifications.map((notification) => (
        <div 
          key={notification.id} 
          className={`flex items-start gap-3 p-4 rounded-lg shadow-lg border w-80 pointer-events-auto transform transition-all duration-300 translate-y-0 opacity-100 ${
            notification.type === 'success' ? 'bg-green-50/90 border-green-200 dark:bg-green-900/30 dark:border-green-800' :
            notification.type === 'error' ? 'bg-red-50/90 border-red-200 dark:bg-red-900/30 dark:border-red-800' :
            'bg-blue-50/90 border-blue-200 dark:bg-blue-900/30 dark:border-blue-800'
          } backdrop-blur-md`}
        >
          <div className="shrink-0 mt-0.5">
            {notification.type === 'success' && <CheckCircle className="w-5 h-5 text-green-500" />}
            {notification.type === 'error' && <XCircle className="w-5 h-5 text-red-500" />}
            {notification.type === 'info' && <Info className="w-5 h-5 text-blue-500" />}
          </div>
          <p className="flex-1 text-sm font-medium text-slate-800 dark:text-slate-200">{notification.message}</p>
          <button 
            onClick={() => removeNotification(notification.id)}
            className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      ))}
    </div>
  )
}
