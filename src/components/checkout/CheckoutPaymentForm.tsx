import { CreditCard, Lock } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { formatCardCvv, formatCardExpiry, formatCardNumber } from '@/lib/cardFormat'

interface CheckoutPaymentFormProps {
  cardNumber: string
  cardHolder: string
  cardExpiry: string
  cardCvv: string
  errors: Record<string, string>
  isSubmitting: boolean
  onCardNumberChange: (value: string) => void
  onCardHolderChange: (value: string) => void
  onCardExpiryChange: (value: string) => void
  onCardCvvChange: (value: string) => void
  onConfirm: () => void
}

export function CheckoutPaymentForm({
  cardNumber,
  cardHolder,
  cardExpiry,
  cardCvv,
  errors,
  isSubmitting,
  onCardNumberChange,
  onCardHolderChange,
  onCardExpiryChange,
  onCardCvvChange,
  onConfirm,
}: CheckoutPaymentFormProps) {
  return (
    <div className="bg-white rounded-3xl p-6 border border-gray-100 card-shadow space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
          <CreditCard className="w-5 h-5 text-[#FF6F59]" />
          4. Dados do Pagamento Seguro
        </h2>
        <span className="text-[11px] text-gray-400 flex items-center gap-1">
          <Lock className="w-3 h-3 text-[#35124A]" /> Criptografia 256-bit
        </span>
      </div>

      <div className="space-y-4 pt-1">
        <div>
          <Label htmlFor="card-number" className="text-xs font-bold text-gray-700 block mb-1">
            Número do Cartão de Crédito
          </Label>
          <div className="relative">
            <Input
              id="card-number"
              placeholder="4532 •••• •••• 8890"
              value={cardNumber}
              onChange={(event) => onCardNumberChange(formatCardNumber(event.target.value))}
              className={`rounded-xl text-sm font-mono ${errors.cardNumber ? 'border-red-500' : 'border-gray-200'}`}
            />
            <CreditCard className="w-4 h-4 text-gray-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>
          {errors.cardNumber && <p className="text-xs text-red-600 mt-1">{errors.cardNumber}</p>}
        </div>

        <div>
          <Label htmlFor="card-holder" className="text-xs font-bold text-gray-700 block mb-1">
            Nome Impresso no Cartão
          </Label>
          <Input
            id="card-holder"
            placeholder="CAROLINA MENDES"
            value={cardHolder}
            onChange={(event) => onCardHolderChange(event.target.value.toUpperCase())}
            className={`rounded-xl text-sm ${errors.cardHolder ? 'border-red-500' : 'border-gray-200'}`}
          />
          {errors.cardHolder && <p className="text-xs text-red-600 mt-1">{errors.cardHolder}</p>}
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label htmlFor="card-expiry" className="text-xs font-bold text-gray-700 block mb-1">
              Validade (MM/AA)
            </Label>
            <Input
              id="card-expiry"
              placeholder="12/28"
              value={cardExpiry}
              onChange={(event) => onCardExpiryChange(formatCardExpiry(event.target.value))}
              className={`rounded-xl text-sm font-mono ${errors.cardExpiry ? 'border-red-500' : 'border-gray-200'}`}
            />
            {errors.cardExpiry && <p className="text-xs text-red-600 mt-1">{errors.cardExpiry}</p>}
          </div>

          <div>
            <Label htmlFor="card-cvv" className="text-xs font-bold text-gray-700 block mb-1">
              Código CVV
            </Label>
            <Input
              id="card-cvv"
              placeholder="123"
              value={cardCvv}
              onChange={(event) => onCardCvvChange(formatCardCvv(event.target.value))}
              className={`rounded-xl text-sm font-mono ${errors.cardCvv ? 'border-red-500' : 'border-gray-200'}`}
            />
            {errors.cardCvv && <p className="text-xs text-red-600 mt-1">{errors.cardCvv}</p>}
          </div>
        </div>
      </div>

      <Button
        type="button"
        disabled={isSubmitting}
        onClick={onConfirm}
        className="w-full mt-4 bg-[#FF6F59] hover:bg-[#F75A42] text-[#35124A] font-extrabold py-6 rounded-2xl shadow-lg shadow-[#FF6F59]/30 btn-hover-effect text-base"
      >
        {isSubmitting ? 'Processando Reserva...' : 'Confirmar Reserva e Concluir'}
      </Button>
    </div>
  )
}
