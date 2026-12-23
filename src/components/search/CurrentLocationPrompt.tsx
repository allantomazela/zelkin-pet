import { LocateFixed } from 'lucide-react'
import { Button } from '@/components/ui/button'

interface CurrentLocationPromptProps {
  isDetecting: boolean
  onAccept: () => void
  onDismiss: () => void
}

export function CurrentLocationPrompt({
  isDetecting,
  onAccept,
  onDismiss,
}: CurrentLocationPromptProps) {
  return (
    <div className="mt-4 max-w-5xl mx-auto bg-white/95 border border-[#EBDDFA] rounded-2xl px-4 py-3 flex flex-col sm:flex-row sm:items-center gap-3 text-left shadow-sm">
      <div className="flex items-start gap-2 flex-1">
        <LocateFixed className="w-4 h-4 text-[#FF6F59] mt-0.5 flex-shrink-0" />
        <div>
          <p className="text-sm font-bold text-[#35124A]">Quer ver acomodações perto de você?</p>
          <p className="text-xs text-gray-500 mt-0.5">
            Usamos sua localização só para preencher a cidade da busca. Você pode alterar quando quiser.
          </p>
        </div>
      </div>
      <div className="flex items-center gap-2 sm:flex-shrink-0">
        <Button
          type="button"
          variant="outline"
          onClick={onDismiss}
          className="rounded-xl font-semibold"
        >
          Agora não
        </Button>
        <Button
          type="button"
          onClick={onAccept}
          disabled={isDetecting}
          className="bg-[#FF6F59] hover:bg-[#F75A42] text-[#35124A] font-bold rounded-xl"
        >
          {isDetecting ? 'Localizando...' : 'Usar minha localização'}
        </Button>
      </div>
    </div>
  )
}
