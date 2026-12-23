import type { FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { Camera, CheckCircle2, Clock, Send, ShieldCheck, Star } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { DailyLogCard } from '@/components/reservations/DailyLogCard'
import { MEDIA_FALLBACK } from '@/lib/mediaFallback'
import type { Booking, ChatMessage, Pet, User } from '@/types'

interface ReservationChatPanelProps {
  booking: Booking
  currentUser: User
  tutor?: User
  host?: User
  pet?: Pet
  messages: ChatMessage[]
  inputText: string
  onInputChange: (value: string) => void
  onSend: (event: FormEvent) => void
  onOpenDailyLog: () => void
  onOpenCheckIn: () => void
  onOpenCheckOut: () => void
}

export function ReservationChatPanel({
  booking,
  currentUser,
  tutor,
  host,
  pet,
  messages,
  inputText,
  onInputChange,
  onSend,
  onOpenDailyLog,
  onOpenCheckIn,
  onOpenCheckOut,
}: ReservationChatPanelProps) {
  const counterpart = currentUser.role === 'host' ? tutor : host

  return (
    <div className="bg-white rounded-3xl border border-gray-100 card-shadow flex flex-col h-[75vh] overflow-hidden">
      <div className="p-4 border-b border-gray-100 bg-[#FAF5FC] flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <img
            src={counterpart?.avatar || MEDIA_FALLBACK}
            alt=""
            className="w-11 h-11 rounded-full object-cover ring-2 ring-[#FF6F59]"
          />
          <div>
            <h3 className="font-extrabold text-sm text-gray-900">
              {currentUser.role === 'host' ? `Tutor: ${tutor?.name}` : `Anfitrião: ${host?.name}`}
            </h3>
            <p className="text-xs text-gray-500">
              Hóspede: <strong>{pet?.name}</strong> ({pet?.breed}) • {booking.checkIn} a{' '}
              {booking.checkOut}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {currentUser.role === 'host' && booking.status === 'in_progress' && (
            <Button
              size="sm"
              onClick={onOpenDailyLog}
              className="bg-[#FF6F59] hover:bg-[#F75A42] text-[#35124A] text-xs font-bold rounded-xl flex items-center gap-1.5 shadow-sm"
            >
              <Camera className="w-3.5 h-3.5" />
              Report Diário do Pet
            </Button>
          )}
          {currentUser.role === 'host' && booking.status === 'confirmed' && (
            <Button
              size="sm"
              onClick={onOpenCheckIn}
              className="bg-[#35124A] hover:bg-[#5E2B7E] text-white text-xs font-bold rounded-xl flex items-center gap-1.5"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              Iniciar Check-in
            </Button>
          )}
          {currentUser.role === 'host' && booking.status === 'in_progress' && (
            <Button
              size="sm"
              variant="outline"
              onClick={onOpenCheckOut}
              className="border-gray-200 text-xs font-bold rounded-xl flex items-center gap-1.5"
            >
              <Clock className="w-3.5 h-3.5" />
              Check-out
            </Button>
          )}
          {booking.status === 'completed' && (
            <Link to="/reviews">
              <Button
                size="sm"
                className="bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold rounded-xl flex items-center gap-1"
              >
                <Star className="w-3.5 h-3.5" />
                Avaliar Estadia
              </Button>
            </Link>
          )}
        </div>
      </div>

      <div className="flex-1 p-4 overflow-y-auto space-y-4 bg-[#FAF5FC]/50">
        {booking.checkInInspection?.completed && (
          <div className="bg-[#EBDDFA] border border-[#E3D6EC] p-3 rounded-2xl text-xs text-[#35124A] flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 flex-shrink-0" />
            <span>
              <strong>Vistoria de Entrada Concluída:</strong> Portões fechados, telas conferidas e
              pet saudável às {booking.checkInInspection.completedAt}.
            </span>
          </div>
        )}

        {messages.map((message) => {
          if (message.isLogEntry && message.logData) {
            return <DailyLogCard key={message.id} message={message} />
          }

          const isMe = message.senderId === currentUser.id
          return (
            <div key={message.id} className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
              <div className="text-[10px] text-gray-400 mb-1 px-1">
                {message.senderName} • {message.timestamp}
              </div>
              <div
                className={`max-w-[78%] p-3.5 rounded-2xl text-xs sm:text-sm leading-relaxed shadow-sm ${
                  isMe
                    ? 'bg-[#FF6F59] text-[#35124A] rounded-br-xs font-medium'
                    : 'bg-white text-gray-800 rounded-bl-xs border border-gray-100'
                }`}
              >
                {message.text}
              </div>
            </div>
          )
        })}
      </div>

      <form onSubmit={onSend} className="p-3 bg-white border-t border-gray-100 flex items-center gap-2">
        <Input
          value={inputText}
          onChange={(event) => onInputChange(event.target.value)}
          placeholder="Escreva uma mensagem..."
          className="rounded-2xl border-gray-200 text-xs sm:text-sm focus-visible:ring-[#FF6F59]"
        />
        <Button
          type="submit"
          size="icon"
          className="w-11 h-11 rounded-2xl bg-[#FF6F59] hover:bg-[#F75A42] text-[#35124A] flex-shrink-0 btn-hover-effect"
        >
          <Send className="w-4 h-4" />
        </Button>
      </form>
    </div>
  )
}
