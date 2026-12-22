import { ChatMessage } from '@/types'
import { formatBrDate, isoFromToday } from '@/lib/dates'

export const MOCK_CHAT_MESSAGES: ChatMessage[] = [
  {
    id: 'msg-1',
    bookingId: 'book-in-progress-1',
    senderId: 'user-tutor-1',
    senderName: 'Carolina Mendes',
    senderRole: 'tutor',
    text: 'Olá Rodrigo! Acabei de deixar o Thor aí com a caminha dele e o pote de ração. Qualquer dúvida me avise!',
    timestamp: 'Hoje às 10:35',
  },
  {
    id: 'msg-2',
    bookingId: 'book-in-progress-1',
    senderId: 'user-host-1',
    senderName: 'Rodrigo PetCare',
    senderRole: 'host',
    text: 'Oi Carolina! Ele já se ambientou super bem, cheirou todo o gramado e tomou água fresca. Tudo tranquilo!',
    timestamp: 'Hoje às 10:42',
  },
  {
    id: 'msg-3',
    bookingId: 'book-in-progress-1',
    senderId: 'user-host-1',
    senderName: 'Rodrigo PetCare',
    senderRole: 'host',
    text: 'Acabei de registrar o Diário de Bordo da manhã. Veja abaixo:',
    timestamp: 'Hoje às 12:15',
    isLogEntry: true,
    logData: {
      id: 'log-1',
      bookingId: 'book-in-progress-1',
      timestamp: 'Hoje às 12:15',
      date: formatBrDate(isoFromToday(-1)),
      photo: 'https://img.usecurling.com/p/600/400?q=golden+retriever+playing+ball',
      notes:
        'Thor brincou 30 minutos na grama com a bolinha e socializou alegremente. Não apresentou nenhuma ansiedade de separação.',
      mood: 'feliz',
      feeding: 'Comeu 100% da porção da manhã com apetite excelente.',
      medication: 'Condroprotetor administrado com petisco às 11h.',
      walks: 'Passeio exploratório no jardim e descanso na sombra.',
    },
  },
  {
    id: 'msg-4',
    bookingId: 'book-in-progress-1',
    senderId: 'user-tutor-1',
    senderName: 'Carolina Mendes',
    senderRole: 'tutor',
    text: 'Que foto mais linda! Fico tão tranquila vendo ele feliz assim. Muito obrigada!',
    timestamp: 'Hoje às 12:20',
  },
]

