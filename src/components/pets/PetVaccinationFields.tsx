import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import type { PetVaccinationDraft } from '@/lib/petVaccines'

interface PetVaccinationFieldsProps {
  vaccinations: PetVaccinationDraft[]
  presets: string[]
  errors: Record<string, string>
  onChange: (vaccinations: PetVaccinationDraft[]) => void
  onAdd: (vaccineName?: string) => void
}

export function PetVaccinationFields(props: PetVaccinationFieldsProps) {
  const update = (id: string, patch: Partial<PetVaccinationDraft>) => {
    props.onChange(props.vaccinations.map((item) => (item.id === id ? { ...item, ...patch } : item)))
  }

  return (
    <div className="space-y-4">
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-gray-600">Carteirinha virtual</p>
        <p className="mt-1 text-xs text-gray-500">
          Preencha as vacinas no sistema. Você também pode enviar a foto da carteirinha física.
        </p>
      </div>
      <div className="flex flex-wrap gap-2">
        {props.presets.map((preset) => (
          <button
            key={preset}
            type="button"
            onClick={() => props.onAdd(preset)}
            className="rounded-full border border-[#E3D6EC] bg-[#FAF5FC] px-3 py-1 text-xs font-semibold text-[#35124A]"
          >
            + {preset}
          </button>
        ))}
      </div>
      {props.vaccinations.map((item, index) => (
        <div key={item.id} className="space-y-3 rounded-2xl border border-gray-100 bg-gray-50 p-4">
          <div className="flex items-center justify-between gap-2">
            <p className="text-sm font-bold text-[#35124A]">Vacina {index + 1}</p>
            <Button
              type="button"
              variant="ghost"
              className="h-8 text-xs text-red-600"
              onClick={() => props.onChange(props.vaccinations.filter((row) => row.id !== item.id))}
            >
              Remover
            </Button>
          </div>
          <Field
            id={`vaccine-name-${item.id}`}
            label="Nome da vacina"
            value={item.vaccineName}
            error={props.errors[`vaccineName-${index}`]}
            onChange={(value) => update(item.id, { vaccineName: value })}
          />
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Field
              id={`applied-on-${item.id}`}
              label="Data da aplicação"
              type="date"
              value={item.appliedOn}
              error={props.errors[`appliedOn-${index}`]}
              onChange={(value) => update(item.id, { appliedOn: value })}
            />
            <Field
              id={`next-due-${item.id}`}
              label="Próxima dose"
              type="date"
              value={item.nextDueOn}
              error={props.errors[`nextDueOn-${index}`]}
              onChange={(value) => update(item.id, { nextDueOn: value })}
            />
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Field
              id={`batch-${item.id}`}
              label="Lote"
              value={item.batchCode}
              onChange={(value) => update(item.id, { batchCode: value })}
            />
            <Field
              id={`vet-${item.id}`}
              label="Veterinário"
              value={item.veterinarianName}
              onChange={(value) => update(item.id, { veterinarianName: value })}
            />
          </div>
        </div>
      ))}
      <Button type="button" variant="outline" className="rounded-xl" onClick={() => props.onAdd()}>
        Adicionar vacina
      </Button>
      {props.errors.vaccines ? <p className="text-xs text-red-600">{props.errors.vaccines}</p> : null}
    </div>
  )
}

function Field({
  id,
  label,
  value,
  error,
  type = 'text',
  onChange,
}: {
  id: string
  label: string
  value: string
  error?: string
  type?: string
  onChange: (value: string) => void
}) {
  return (
    <div>
      <Label htmlFor={id} className="mb-1 block text-xs font-bold text-gray-700">
        {label}
      </Label>
      <Input
        id={id}
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className={`rounded-xl ${error ? 'border-red-500 ring-1 ring-red-500' : 'border-gray-200'}`}
      />
      {error ? <p className="mt-1 text-xs text-red-600">{error}</p> : null}
    </div>
  )
}
