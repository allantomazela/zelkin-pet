import { formatOfferClock } from '@/lib/dogWalkerReputation'

interface WalkSearchTimerProps {
  secondsLeft: number
  elapsedSeconds: number
  walkerName: string
  petName: string
}

export function WalkSearchTimer({
  secondsLeft,
  elapsedSeconds,
  walkerName,
  petName,
}: WalkSearchTimerProps) {
  return (
    <div className="space-y-3">
      <p className="text-sm font-semibold text-[#5E2B7E]">Procurando dog walker na sua região</p>
      <p className="text-lg font-bold text-[#35124A]">
        {walkerName || 'Aguardando um parceiro'} · {petName}
      </p>
      <div className="rounded-2xl bg-[#FAF5FC] px-4 py-3 text-center">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-[#66547A]">
          Tempo restante da busca
        </p>
        <p className="mt-1 text-3xl font-extrabold tabular-nums text-[#35124A]">
          {formatOfferClock(secondsLeft)}
        </p>
        <p className="mt-1 text-xs text-[#66547A]">
          Busca em andamento há {formatOfferClock(elapsedSeconds)}. Se ninguém aceitar, o pedido volta ao início.
        </p>
      </div>
    </div>
  )
}
