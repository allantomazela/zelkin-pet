import { ShieldCheck } from 'lucide-react'
import { Button } from '@/components/ui/button'

interface CheckoutPaymentFormProps {
  isSubmitting: boolean
  onConfirm: () => void
}

export function CheckoutPaymentForm({ isSubmitting, onConfirm }: CheckoutPaymentFormProps) {
  return (
    <div className="bg-white rounded-3xl p-6 border border-gray-100 card-shadow space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-[#FF6F59]" />
          4. Confirmação da reserva
        </h2>
      </div>

      <p className="text-sm text-[#66547A] leading-relaxed">
        O pagamento online ainda não está ativo. Ao confirmar, a solicitação segue para o anfitrião
        ou entra como reserva instantânea, conforme o anúncio. Nenhum cartão é cobrado nesta etapa.
        O total acima é o valor da estadia; a comissão da plataforma sai do repasse ao anfitrião
        quando o pagamento existir.
      </p>

      <Button
        type="button"
        disabled={isSubmitting}
        onClick={onConfirm}
        className="w-full mt-4 bg-[#FF6F59] hover:bg-[#F75A42] text-[#35124A] font-extrabold py-6 rounded-2xl shadow-lg shadow-[#FF6F59]/30 btn-hover-effect text-base"
      >
        {isSubmitting ? 'Enviando reserva...' : 'Confirmar reserva'}
      </Button>
    </div>
  )
}
