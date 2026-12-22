import { Calendar as CalendarIcon, DollarSign, Star, TrendingUp, Users } from 'lucide-react'
import { useData } from '@/context/DataContext'

export function HostStatsOverview() {
  const { bookings } = useData()
  const activeCount = bookings.filter(
    (booking) => booking.status === 'confirmed' || booking.status === 'in_progress',
  ).length

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
      <div className="bg-white rounded-3xl p-6 border border-gray-100 card-shadow flex items-center justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-gray-400">Reservas Ativas</p>
          <h3 className="text-3xl font-extrabold text-gray-900 mt-1">{activeCount}</h3>
          <p className="text-xs text-[#35124A] font-semibold mt-1 flex items-center gap-1">
            <TrendingUp className="w-3.5 h-3.5" /> +2 esta semana
          </p>
        </div>
        <div className="w-12 h-12 rounded-2xl bg-[#EBDDFA] text-[#35124A] flex items-center justify-center">
          <Users className="w-6 h-6" />
        </div>
      </div>

      <div className="bg-white rounded-3xl p-6 border border-gray-100 card-shadow flex items-center justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-gray-400">
            Receita Mensal (Mock)
          </p>
          <h3 className="text-3xl font-extrabold text-[#35124A] mt-1">R$ 3.840</h3>
          <p className="text-xs text-[#35124A] font-semibold mt-1">+18% vs mês anterior</p>
        </div>
        <div className="w-12 h-12 rounded-2xl bg-[#EBDDFA] text-[#35124A] flex items-center justify-center">
          <DollarSign className="w-6 h-6" />
        </div>
      </div>

      <div className="bg-white rounded-3xl p-6 border border-gray-100 card-shadow flex items-center justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-gray-400">Avaliação Média</p>
          <h3 className="text-3xl font-extrabold text-gray-900 mt-1 flex items-center gap-1">
            4.98 <Star className="w-5 h-5 fill-[#EAB308] text-[#EAB308]" />
          </h3>
          <p className="text-xs text-gray-500 font-medium mt-1">Baseada em 142 estadias</p>
        </div>
        <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-700 flex items-center justify-center">
          <Star className="w-6 h-6" />
        </div>
      </div>

      <div className="bg-white rounded-3xl p-6 border border-gray-100 card-shadow flex items-center justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-gray-400">Taxa de Ocupação</p>
          <h3 className="text-3xl font-extrabold text-gray-900 mt-1">84%</h3>
          <p className="text-xs text-gray-500 font-medium mt-1">Alta temporada pet</p>
        </div>
        <div className="w-12 h-12 rounded-2xl bg-[#EBDDFA] text-[#35124A] flex items-center justify-center">
          <CalendarIcon className="w-6 h-6" />
        </div>
      </div>
    </div>
  )
}
