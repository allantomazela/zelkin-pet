import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { BEHAVIOR_PRESETS } from '@/components/pets/newPet.constants'
import type { EnergyLevel } from '@/types'

interface NewPetBehaviorStepProps {
  energyLevel: EnergyLevel
  selectedTags: string[]
  specialNeeds: string
  fearsAndTriggers: string
  onEnergyLevelChange: (value: EnergyLevel) => void
  onToggleTag: (tag: string) => void
  onSpecialNeedsChange: (value: string) => void
  onFearsChange: (value: string) => void
}

export function NewPetBehaviorStep(props: NewPetBehaviorStepProps) {
  return (
    <div className="space-y-6">
      <div>
        <Label className="text-xs font-bold uppercase tracking-wider text-gray-600 block mb-2">
          Nível de Energia
        </Label>
        <div className="grid grid-cols-3 gap-3">
          {[
            { id: 'Baixo' as const, desc: 'Dorme bastante, passeios curtos' },
            { id: 'Médio' as const, desc: 'Brincalhão, passeios moderados' },
            { id: 'Alto' as const, desc: 'Muita energia, precisa correr' },
          ].map((energy) => (
            <button
              key={energy.id}
              type="button"
              onClick={() => props.onEnergyLevelChange(energy.id)}
              className={`p-3 rounded-2xl border text-center transition-all ${
                props.energyLevel === energy.id
                  ? 'bg-[#EBDDFA] border-[#FF6F59] text-[#35124A] ring-2 ring-[#FF6F59]/30'
                  : 'border-gray-200 text-gray-600 hover:border-gray-300'
              }`}
            >
              <p className="font-bold text-sm">{energy.id}</p>
              <p className="text-[10px] text-gray-400 mt-0.5">{energy.desc}</p>
            </button>
          ))}
        </div>
      </div>

      <div>
        <Label className="text-xs font-bold uppercase tracking-wider text-gray-600 block mb-2">
          Tags Comportamentais (Selecione as que combinam)
        </Label>
        <div className="flex flex-wrap gap-2">
          {BEHAVIOR_PRESETS.map((tag) => {
            const isSelected = props.selectedTags.includes(tag)
            return (
              <button
                key={tag}
                type="button"
                onClick={() => props.onToggleTag(tag)}
                className={`text-xs px-3 py-1.5 rounded-full font-semibold transition-all border ${
                  isSelected
                    ? 'bg-[#35124A] text-white border-[#35124A]'
                    : 'bg-gray-50 text-gray-700 border-gray-200 hover:border-gray-300'
                }`}
              >
                {isSelected ? '✓ ' : '+ '} {tag}
              </button>
            )
          })}
        </div>
      </div>

      <div>
        <Label htmlFor="special-needs" className="text-xs font-bold text-gray-700 block mb-1">
          Necessidades Especiais ou Rotina Alimentar
        </Label>
        <Textarea
          id="special-needs"
          rows={2}
          placeholder="Ex: Ração especial 2x ao dia, colírio pela manhã, não pode comer petiscos de frango..."
          value={props.specialNeeds}
          onChange={(event) => props.onSpecialNeedsChange(event.target.value)}
          className="rounded-xl border-gray-200 text-xs"
        />
      </div>

      <div>
        <Label htmlFor="fears" className="text-xs font-bold text-gray-700 block mb-1">
          Medos e Gatilhos Conhecidos
        </Label>
        <Input
          id="fears"
          placeholder="Ex: Trovões fortes, fogos de artifício, aspirador de pó..."
          value={props.fearsAndTriggers}
          onChange={(event) => props.onFearsChange(event.target.value)}
          className="rounded-xl border-gray-200 text-xs"
        />
      </div>
    </div>
  )
}
