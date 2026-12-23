import type { ReactNode } from 'react'
import { Calendar as CalendarIcon, DollarSign, Star, TrendingUp, Users } from 'lucide-react'
import { useData } from '@/context/DataContext'
import { formatBrl } from '@/lib/formatMoney'
import { calculateHostStats, filterHostListings } from '@/lib/hostStats'

export function HostStatsOverview() {
  const { currentUser, listings, bookings } = useData()
  const hostListings = filterHostListings(listings, currentUser.id)
  const stats = calculateHostStats(hostListings, bookings)
  const weekLabel =
    stats.bookingsThisWeek === 0
      ? 'Nenhuma nova nesta semana'
      : stats.bookingsThisWeek === 1
        ? '1 nova nesta semana'
        : `${stats.bookingsThisWeek} novas nesta semana`
  const ratingLabel =
    stats.averageRating === null ? 'Sem avaliações' : stats.averageRating.toFixed(2)
  const reviewsLabel =
    stats.reviewsCount === 1
      ? 'Baseada em 1 avaliação'
      : `Baseada em ${stats.reviewsCount} avaliações`
  const occupancyLabel =
    stats.activeListingsCount === 0 ? 'Nenhum anúncio ativo' : 'Próximos 30 dias'

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
      <HostStatCard
        label="Reservas Ativas"
        value={String(stats.activeBookings)}
        hint={weekLabel}
        hintClassName="text-[#35124A] font-semibold"
        icon={<Users className="w-6 h-6" />}
        iconClassName="bg-[#EBDDFA] text-[#35124A]"
        showTrend={stats.bookingsThisWeek > 0}
      />
      <HostStatCard
        label="Reservas do mês"
        value={formatBrl(stats.monthReservationTotal)}
        hint="Valor líquido após a comissão da plataforma"
        hintClassName="text-[#35124A] font-semibold"
        valueClassName="text-[#35124A]"
        icon={<DollarSign className="w-6 h-6" />}
        iconClassName="bg-[#EBDDFA] text-[#35124A]"
      />
      <HostStatCard
        label="Avaliação Média"
        value={ratingLabel}
        hint={stats.reviewsCount === 0 ? 'Ainda não há avaliações publicadas' : reviewsLabel}
        icon={<Star className="w-6 h-6" />}
        iconClassName="bg-amber-50 text-amber-700"
        showStar={stats.averageRating !== null}
      />
      <HostStatCard
        label="Taxa de Ocupação"
        value={`${stats.occupancyPercent}%`}
        hint={occupancyLabel}
        icon={<CalendarIcon className="w-6 h-6" />}
        iconClassName="bg-[#EBDDFA] text-[#35124A]"
      />
    </div>
  )
}

interface HostStatCardProps {
  label: string
  value: string
  hint: string
  icon: ReactNode
  iconClassName: string
  hintClassName?: string
  valueClassName?: string
  showTrend?: boolean
  showStar?: boolean
}

function HostStatCard({
  label,
  value,
  hint,
  icon,
  iconClassName,
  hintClassName = 'text-gray-500 font-medium',
  valueClassName = 'text-gray-900',
  showTrend = false,
  showStar = false,
}: HostStatCardProps) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-3xl border border-gray-100 bg-white p-5 card-shadow sm:p-6">
      <div className="min-w-0">
        <p className="text-xs font-bold uppercase tracking-wider text-gray-400">{label}</p>
        <h3 className={`text-3xl font-extrabold mt-1 flex items-center gap-1 ${valueClassName}`}>
          {value}
          {showStar ? <Star className="w-5 h-5 fill-[#EAB308] text-[#EAB308]" /> : null}
        </h3>
        <p className={`text-xs mt-1 flex items-center gap-1 ${hintClassName}`}>
          {showTrend ? <TrendingUp className="w-3.5 h-3.5" /> : null}
          {hint}
        </p>
      </div>
      <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${iconClassName}`}>
        {icon}
      </div>
    </div>
  )
}
