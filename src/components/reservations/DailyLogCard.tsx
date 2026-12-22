import { Sparkles } from 'lucide-react'
import type { ChatMessage } from '@/types'

export function DailyLogCard({ message }: { message: ChatMessage }) {
  const log = message.logData
  if (!log) return null

  return (
    <div className="max-w-md mx-auto my-4 bg-white border border-[#FF6F59]/30 rounded-3xl overflow-hidden card-shadow">
      <div className="bg-gradient-to-r from-[#35124A] to-[#FF6F59] p-3 text-white flex items-center justify-between">
        <span className="text-xs font-bold flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5" />
          Diário de Bordo Oficial Zelkin Pet
        </span>
        <span className="text-[10px] bg-white/20 px-2 py-0.5 rounded-full font-semibold">
          {log.date}
        </span>
      </div>

      <div className="aspect-[16/10] bg-gray-100 overflow-hidden relative">
        <img src={log.photo} alt="Foto do Pet" className="w-full h-full object-cover" />
        <div className="absolute bottom-2 right-2 bg-black/70 backdrop-blur-md text-white text-xs font-bold px-3 py-1 rounded-full flex items-center gap-1">
          <span>Humor:</span>
          <span className="capitalize">{log.mood} 😄</span>
        </div>
      </div>

      <div className="p-4 space-y-2 text-xs">
        <p className="text-gray-800 font-medium leading-relaxed">"{log.notes}"</p>
        <div className="pt-2 border-t border-gray-100 text-gray-600 space-y-1">
          <p>
            🍖 <strong>Alimentação:</strong> {log.feeding}
          </p>
          {log.medication && (
            <p className="text-amber-800">
              💊 <strong>Medicação:</strong> {log.medication}
            </p>
          )}
          {log.walks && (
            <p>
              🐾 <strong>Atividades:</strong> {log.walks}
            </p>
          )}
        </div>
        <p className="text-[10px] text-gray-400 text-right pt-1">{message.timestamp}</p>
      </div>
    </div>
  )
}
