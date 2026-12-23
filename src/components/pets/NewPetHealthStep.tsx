import type { ChangeEvent } from 'react'
import { AlertCircle, FileCheck, ShieldCheck, UploadCloud } from 'lucide-react'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

interface NewPetHealthStepProps {
  vetClinic: string
  hasV8: boolean
  hasRabies: boolean
  uploadedDocName: string
  uploadError: string
  clinicError?: string
  onVetClinicChange: (value: string) => void
  onHasV8Change: (value: boolean) => void
  onHasRabiesChange: (value: boolean) => void
  onFileUpload: (event: ChangeEvent<HTMLInputElement>) => void
}

export function NewPetHealthStep(props: NewPetHealthStepProps) {
  return (
    <div className="space-y-6">
      <div className="bg-[#EBDDFA] p-4 rounded-2xl border border-[#E3D6EC] flex items-start gap-3">
        <ShieldCheck className="w-5 h-5 text-[#35124A] flex-shrink-0 mt-0.5" />
        <p className="text-xs text-[#35124A] leading-relaxed">
          Para segurança de todos os hóspedes, os anfitriões exigem comprovação de vacinas em dia.
        </p>
      </div>

      <div className="border-2 border-dashed border-gray-200 hover:border-[#FF6F59] rounded-3xl p-6 text-center transition-colors">
        <UploadCloud className="w-10 h-10 text-gray-400 mx-auto mb-2" />
        <h4 className="text-sm font-bold text-gray-800">Carteira de Vacinação do Pet</h4>
        <p className="text-xs text-gray-500 max-w-sm mx-auto mt-1 mb-4">
          Envie foto nítida ou PDF da caderneta contendo os carimbos das vacinas (Máx 5MB).
        </p>
        <label className="inline-flex items-center gap-2 bg-[#EBDDFA] text-[#35124A] hover:bg-[#EBDDFA] font-bold text-xs px-4 py-2.5 rounded-xl cursor-pointer transition-colors">
          <span>Selecionar Arquivo</span>
          <input
            type="file"
            accept=".pdf,.jpg,.jpeg,.png"
            onChange={props.onFileUpload}
            className="hidden"
          />
        </label>
        {props.uploadedDocName && (
          <div className="mt-4 inline-flex items-center gap-2 bg-gray-50 border border-gray-200 text-gray-700 px-3 py-1.5 rounded-xl text-xs font-semibold">
            <FileCheck className="w-4 h-4 text-[#FF6F59]" />
            <span>{props.uploadedDocName}</span>
          </div>
        )}
        {props.uploadError && (
          <p className="text-xs text-red-600 mt-2 flex items-center justify-center gap-1">
            <AlertCircle className="w-3.5 h-3.5" />
            {props.uploadError}
          </p>
        )}
      </div>

      <div className="space-y-3 bg-gray-50 p-4 rounded-2xl border border-gray-100">
        <p className="text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
          Vacinas Administradas no Último Ano:
        </p>
        <VaccineCheck
          id="vac-v8"
          label="Vacinas obrigatórias da espécie (em dia)"
          checked={props.hasV8}
          onChange={props.onHasV8Change}
        />
        <VaccineCheck
          id="vac-rabies"
          label="Proteção contra raiva, quando a espécie exigir"
          checked={props.hasRabies}
          onChange={props.onHasRabiesChange}
        />
      </div>

      <div>
        <Label htmlFor="vet-clinic" className="text-xs font-bold text-gray-700 block mb-1">
          Clínica Veterinária Habitual *
        </Label>
        <Input
          id="vet-clinic"
          placeholder="Nome do hospital ou clínica que costuma atender seu pet"
          value={props.vetClinic}
          onChange={(event) => props.onVetClinicChange(event.target.value)}
          className={`rounded-xl ${props.clinicError ? 'border-red-500 ring-1 ring-red-500' : 'border-gray-200'}`}
        />
        {props.clinicError && <p className="text-xs text-red-600 mt-1">{props.clinicError}</p>}
      </div>
    </div>
  )
}

function VaccineCheck({
  id,
  label,
  checked,
  onChange,
}: {
  id: string
  label: string
  checked: boolean
  onChange: (value: boolean) => void
}) {
  return (
    <div className="flex items-center space-x-2">
      <Checkbox id={id} checked={checked} onCheckedChange={(value) => onChange(!!value)} />
      <label htmlFor={id} className="text-xs font-medium text-gray-700 cursor-pointer">
        {label}
      </label>
    </div>
  )
}
