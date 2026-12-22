import { Cat, Dog, PawPrint } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import type { PetSize, PetSpecies } from '@/types'

interface NewPetIdentityStepProps {
  species: PetSpecies
  name: string
  breed: string
  size: PetSize
  age: string
  gender: 'Macho' | 'Fêmea'
  isNeutered: boolean
  photoName: string
  errors: Record<string, string>
  onSpeciesChange: (value: PetSpecies) => void
  onNameChange: (value: string) => void
  onBreedChange: (value: string) => void
  onSizeChange: (value: PetSize) => void
  onAgeChange: (value: string) => void
  onGenderChange: (value: 'Macho' | 'Fêmea') => void
  onNeuteredChange: (value: boolean) => void
  onPhotoFileChange: (file: File | null) => void
}

export function NewPetIdentityStep(props: NewPetIdentityStepProps) {
  return (
    <div className="space-y-5">
      <div>
        <Label className="text-xs font-bold uppercase tracking-wider text-gray-600 block mb-2">
          Espécie do Pet *
        </Label>
        <div className="grid grid-cols-3 gap-3">
          {[
            { id: 'cachorro' as const, label: 'Cachorro', icon: Dog },
            { id: 'gato' as const, label: 'Gato', icon: Cat },
            { id: 'outro' as const, label: 'Outro', icon: PawPrint },
          ].map((option) => {
            const Icon = option.icon
            const isSelected = props.species === option.id
            return (
              <button
                key={option.id}
                type="button"
                onClick={() => props.onSpeciesChange(option.id)}
                className={`p-3 rounded-2xl border flex flex-col items-center gap-2 font-bold text-sm transition-all ${
                  isSelected
                    ? 'bg-[#EBDDFA] border-[#FF6F59] text-[#35124A] ring-2 ring-[#FF6F59]/30'
                    : 'border-gray-200 text-gray-600 hover:border-gray-300'
                }`}
              >
                <Icon className="w-5 h-5" />
                {option.label}
              </button>
            )
          })}
        </div>
      </div>

      <Field
        id="pet-name"
        label="Nome do Pet *"
        placeholder="Ex: Thor, Mia, Pipoca"
        value={props.name}
        error={props.errors.name}
        onChange={props.onNameChange}
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Field
          id="pet-breed"
          label="Raça *"
          placeholder="Ex: Golden, Siamês, SRD..."
          value={props.breed}
          error={props.errors.breed}
          onChange={props.onBreedChange}
        />
        <Field
          id="pet-age"
          label="Idade *"
          placeholder="Ex: 3 anos e meio"
          value={props.age}
          error={props.errors.age}
          onChange={props.onAgeChange}
        />
      </div>

      <div>
        <Label className="text-xs font-bold uppercase tracking-wider text-gray-600 block mb-2">
          Porte do Pet *
        </Label>
        <div className="grid grid-cols-3 gap-3">
          {[
            { id: 'Pequeno' as const, desc: 'Até 10kg' },
            { id: 'Médio' as const, desc: '11kg a 25kg' },
            { id: 'Grande' as const, desc: 'Mais de 25kg' },
          ].map((size) => (
            <button
              key={size.id}
              type="button"
              onClick={() => props.onSizeChange(size.id)}
              className={`p-3 rounded-2xl border text-center transition-all ${
                props.size === size.id
                  ? 'bg-[#EBDDFA] border-[#FF6F59] text-[#35124A] ring-2 ring-[#FF6F59]/30'
                  : 'border-gray-200 text-gray-600 hover:border-gray-300'
              }`}
            >
              <p className="font-bold text-sm">{size.id}</p>
              <p className="text-[11px] text-gray-400">{size.desc}</p>
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
        <ChoiceGroup
          label="Sexo"
          options={[
            { value: 'Macho', label: 'Macho' },
            { value: 'Fêmea', label: 'Fêmea' },
          ]}
          selected={props.gender}
          onSelect={(value) => props.onGenderChange(value as 'Macho' | 'Fêmea')}
        />
        <ChoiceGroup
          label="Castrado?"
          options={[
            { value: 'yes', label: 'Sim' },
            { value: 'no', label: 'Não' },
          ]}
          selected={props.isNeutered ? 'yes' : 'no'}
          onSelect={(value) => props.onNeuteredChange(value === 'yes')}
        />
      </div>

      <div className="pt-2">
        <Label htmlFor="pet-photo" className="text-xs font-bold text-gray-700 block mb-1">
          Foto do Pet (opcional)
        </Label>
        <Input
          id="pet-photo"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={(event) => props.onPhotoFileChange(event.target.files?.[0] ?? null)}
          className="rounded-xl border-gray-200 text-xs"
        />
        {props.photoName ? (
          <p className="text-xs text-gray-500 mt-1">Arquivo selecionado: {props.photoName}</p>
        ) : null}
      </div>
    </div>
  )
}

function Field({
  id,
  label,
  placeholder,
  value,
  error,
  onChange,
}: {
  id: string
  label: string
  placeholder: string
  value: string
  error?: string
  onChange: (value: string) => void
}) {
  return (
    <div>
      <Label htmlFor={id} className="text-xs font-bold text-gray-700 block mb-1">
        {label}
      </Label>
      <Input
        id={id}
        placeholder={placeholder}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className={`rounded-xl ${error ? 'border-red-500 ring-1 ring-red-500' : 'border-gray-200'}`}
      />
      {error && <p className="text-xs text-red-600 mt-1">{error}</p>}
    </div>
  )
}

function ChoiceGroup({
  label,
  options,
  selected,
  onSelect,
}: {
  label: string
  options: { value: string; label: string }[]
  selected: string
  onSelect: (value: string) => void
}) {
  return (
    <div>
      <Label className="text-xs font-bold text-gray-700 block mb-2">{label}</Label>
      <div className="flex gap-2">
        {options.map((option) => (
          <button
            key={option.value}
            type="button"
            onClick={() => onSelect(option.value)}
            className={`flex-1 py-2.5 rounded-xl border text-xs font-bold transition-all ${
              selected === option.value
                ? 'bg-[#EBDDFA] border-[#FF6F59] text-[#35124A]'
                : 'border-gray-200 text-gray-600'
            }`}
          >
            {option.label}
          </button>
        ))}
      </div>
    </div>
  )
}
