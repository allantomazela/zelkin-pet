import { Checkbox } from '@/components/ui/checkbox'
import { Textarea } from '@/components/ui/textarea'
import type { Listing } from '@/types'

interface CheckoutHealthNotesProps {
  value: string
  onChange: (value: string) => void
}

export function CheckoutHealthNotes({ value, onChange }: CheckoutHealthNotesProps) {
  return (
    <div className="bg-white rounded-3xl p-6 border border-gray-100 card-shadow space-y-3">
      <h2 className="text-lg font-bold text-gray-900">2. Instruções de Saúde & Cuidados (Opcional)</h2>
      <p className="text-xs text-gray-500">
        Avise o anfitrião sobre alergias, medicamentos, horários de refeição ou preferências do seu
        pet.
      </p>
      <Textarea
        rows={3}
        placeholder="Ex: Levará ração própria na mochila; tomar metade de um comprimido para articulação às 10h; não soltar perto de outros cães machos sem supervisão..."
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="rounded-2xl border-gray-200 text-xs"
      />
    </div>
  )
}

interface CheckoutPolicyProps {
  listing: Listing
  checkIn: string
  accepted: boolean
  error?: string
  onChange: (accepted: boolean) => void
}

export function CheckoutPolicy({
  listing,
  checkIn,
  accepted,
  error,
  onChange,
}: CheckoutPolicyProps) {
  return (
    <div className="bg-white rounded-3xl p-6 border border-gray-100 card-shadow space-y-4">
      <h2 className="text-lg font-bold text-gray-900">
        3. Política de Cancelamento: {listing.cancellationPolicy}
      </h2>
      <div className="p-4 bg-[#FAF5FC] rounded-2xl border border-gray-100 text-xs text-gray-600 leading-relaxed">
        {listing.cancellationPolicy === 'Flexível' && (
          <p>
            <strong>Cancelamento Flexível:</strong> Reembolso integral se cancelado até 24 horas
            antes do horário de check-in (14h do dia {checkIn}). Cancelamentos posteriores têm
            reembolso de 50% das diárias não utilizadas, deduzida a taxa de limpeza.
          </p>
        )}
        {listing.cancellationPolicy === 'Moderada' && (
          <p>
            <strong>Cancelamento Moderado:</strong> Reembolso de 100% até 5 dias antes do check-in.
            Menos de 5 dias recebe 50% do valor total da reserva.
          </p>
        )}
        {listing.cancellationPolicy === 'Rigorosa' && (
          <p>
            <strong>Cancelamento Rigoroso:</strong> Reembolso integral somente para cancelamentos
            feitos com pelo menos 14 dias de antecedência. Menos de 7 dias não há reembolso.
          </p>
        )}
      </div>

      <div className="flex items-start space-x-2 pt-1">
        <Checkbox
          id="policy-accept"
          checked={accepted}
          onCheckedChange={(checked) => onChange(!!checked)}
        />
        <label htmlFor="policy-accept" className="text-xs text-gray-700 leading-normal cursor-pointer">
          Li e concordo com a <strong>Política de Cancelamento ({listing.cancellationPolicy})</strong>{' '}
          e com as regras de aceitação de animais deste anfitrião.
        </label>
      </div>
      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  )
}
