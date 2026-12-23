import type { Dispatch, SetStateAction } from 'react'
import { MEDIA_FALLBACK } from '@/lib/mediaFallback'
import type { Booking, ChatMessage, DailyLogEntry, User } from '@/types'

type ToastFn = (input: { title: string; description?: string; variant?: 'destructive' }) => void

export function createBookingActions(
  setBookings: Dispatch<SetStateAction<Booking[]>>,
  setMessages: Dispatch<SetStateAction<ChatMessage[]>>,
  currentUser: User,
  toast: ToastFn,
) {
  return {
    createBooking: (bookingData: Omit<Booking, 'id' | 'createdAt'>): Booking => {
      const newBooking: Booking = {
        ...bookingData,
        id: `book-${Date.now()}`,
        createdAt: new Date().toISOString().split('T')[0],
      }
      setBookings((prev) => [newBooking, ...prev])
      return newBooking
    },
    approveBooking: (bookingId: string) => {
      setBookings((prev) =>
        prev.map((booking) =>
          booking.id === bookingId ? { ...booking, status: 'confirmed' } : booking,
        ),
      )
      toast({
        title: 'Reserva Aprovada!',
        description: 'O tutor foi notificado e a estadia está confirmada.',
      })
    },
    rejectBooking: (bookingId: string, reason?: string) => {
      setBookings((prev) =>
        prev.map((booking) =>
          booking.id === bookingId
            ? {
                ...booking,
                status: 'cancelled',
                rejectionReason: reason || 'Não disponível nas datas',
              }
            : booking,
        ),
      )
      toast({
        title: 'Solicitação recusada',
        description: 'O status da reserva foi atualizado para cancelado.',
        variant: 'destructive',
      })
    },
    addChatMessage: (bookingId: string, text: string) => {
      const now = new Date()
      const timeStr = `Hoje às ${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`
      const newMsg: ChatMessage = {
        id: `msg-${Date.now()}`,
        bookingId,
        senderId: currentUser.id,
        senderName: currentUser.name,
        senderRole: currentUser.role === 'host' ? 'host' : 'tutor',
        text,
        timestamp: timeStr,
      }
      setMessages((prev) => [...prev, newMsg])

      if (currentUser.role === 'tutor') {
        setTimeout(() => {
          setMessages((prev) => [
            ...prev,
            {
              id: `msg-${Date.now() + 1}`,
              bookingId,
              senderId: 'user-host-1',
              senderName: 'Rodrigo PetCare (Anfitrião)',
              senderRole: 'host',
              text: 'Recebido com sucesso! Por aqui está tudo tranquilo com seu pet. Já te envio mais notícias e fotos!',
              timestamp: 'Agora mesmo',
            },
          ])
        }, 1500)
      }
    },
    addDailyLogEntry: (
      bookingId: string,
      entry: Omit<DailyLogEntry, 'id' | 'bookingId' | 'timestamp'>,
    ) => {
      const now = new Date()
      const timeStr = `Hoje às ${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`
      const fullLog: DailyLogEntry = {
        ...entry,
        id: `log-${Date.now()}`,
        bookingId,
        timestamp: timeStr,
      }
      setMessages((prev) => [
        ...prev,
        {
          id: `msg-log-${Date.now()}`,
          bookingId,
          senderId: currentUser.id,
          senderName: currentUser.name,
          senderRole: 'host',
          text: `Novo Diário de Bordo publicado (${entry.date})`,
          timestamp: timeStr,
          isLogEntry: true,
          logData: fullLog,
        },
      ])
      toast({
        title: 'Diário de Bordo publicado!',
        description: 'O tutor já pode visualizar fotos e status do pet.',
      })
    },
    completeCheckIn: (bookingId: string, notes?: string, photo?: string) => {
      const now = new Date()
      const timeStr = `${now.toLocaleDateString('pt-BR')} ${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`
      setBookings((prev) =>
        prev.map((booking) =>
          booking.id === bookingId
            ? {
                ...booking,
                status: 'in_progress',
                checkInInspection: {
                  completed: true,
                  photo: photo || MEDIA_FALLBACK,
                  notes: notes || 'Check-in e vistoria concluídos com sucesso.',
                  completedAt: timeStr,
                },
              }
            : booking,
        ),
      )
      toast({
        title: 'Check-in confirmado!',
        description: 'A hospedagem agora está em andamento.',
      })
    },
    completeCheckOut: (bookingId: string, notes?: string) => {
      const now = new Date()
      const timeStr = `${now.toLocaleDateString('pt-BR')} ${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`
      setBookings((prev) =>
        prev.map((booking) =>
          booking.id === bookingId
            ? {
                ...booking,
                status: 'completed',
                checkOutInspection: {
                  completed: true,
                  depositReleased: true,
                  notes: notes || 'Check-out finalizado. Caução de segurança liberada.',
                  completedAt: timeStr,
                },
              }
            : booking,
        ),
      )
      toast({
        title: 'Check-out finalizado!',
        description: 'Hospedagem concluída e caução liberada. Agora vocês podem se avaliar!',
      })
    },
  }
}
