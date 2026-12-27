import { Button } from '@/components/ui/button'

interface WalkUnavailableNoticeProps {
  onRetry: () => void
}

export function WalkUnavailableNotice({ onRetry }: WalkUnavailableNoticeProps) {
  return (
    <div className="space-y-3 rounded-[24px] border border-[#E3D6EC] bg-white p-4">
      <p className="text-sm font-semibold text-[#5E2B7E]">Busca encerrada</p>
      <p className="text-lg font-bold text-[#35124A]">
        Não encontramos dog walker disponível na sua região agora.
      </p>
      <p className="text-sm text-[#66547A]">
        Nenhum parceiro aceitou o passeio nesta localidade. Tente de novo em alguns minutos.
      </p>
      <Button type="button" onClick={onRetry} className="bg-[#35124A] font-bold text-white hover:bg-[#4A1C66]">
        Tentar de novo
      </Button>
    </div>
  )
}
