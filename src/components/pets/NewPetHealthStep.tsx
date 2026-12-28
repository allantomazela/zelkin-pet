import type { ChangeEvent } from 'react'
import { AlertCircle, FileCheck, ShieldCheck, UploadCloud } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { PetVaccinationFields } from '@/components/pets/PetVaccinationFields'
import type { PetVaccinationDraft } from '@/lib/petVaccines'

interface NewPetHealthStepProps {
  vetClinic: string
  vaccinations: PetVaccinationDraft[]
  vaccinePresets: string[]
  uploadedDocName: string
  uploadError: string
  errors: Record<string, string>
  onVetClinicChange: (value: string) => void
  onVaccinationsChange: (value: PetVaccinationDraft[]) => void
  onAddVaccination: (vaccineName?: string) => void
  onFileUpload: (event: ChangeEvent<HTMLInputElement>) => void
}

export function NewPetHealthStep(props: NewPetHealthStepProps) {
  return (
    <div className="space-y-6">
      <div className="flex items-start gap-3 rounded-2xl border border-[#E3D6EC] bg-[#EBDDFA] p-4">
        <ShieldCheck className="mt-0.5 h-5 w-5 flex-shrink-0 text-[#35124A]" />
        <p className="text-xs leading-relaxed text-[#35124A]">
          Preencha a carteirinha virtual, envie a foto da carteirinha física, ou faça as duas coisas.
          Esses dados ficam visíveis para o anfitrião quando houver reserva.
        </p>
      </div>

      <PetVaccinationFields
        vaccinations={props.vaccinations}
        presets={props.vaccinePresets}
        errors={props.errors}
        onChange={props.onVaccinationsChange}
        onAdd={props.onAddVaccination}
      />

      <div className="rounded-3xl border-2 border-dashed border-gray-200 p-6 text-center transition-colors hover:border-[#FF6F59]">
        <UploadCloud className="mx-auto mb-2 h-10 w-10 text-gray-400" />
        <h4 className="text-sm font-bold text-gray-800">Foto ou PDF da carteirinha física</h4>
        <p className="mx-auto mt-1 mb-4 max-w-sm text-xs text-gray-500">
          Envie uma imagem nítida ou PDF com os carimbos. Máximo 5MB.
        </p>
        <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#EBDDFA] px-4 py-2.5 text-xs font-bold text-[#35124A]">
          <span>Selecionar arquivo</span>
          <input
            type="file"
            accept=".pdf,.jpg,.jpeg,.png"
            onChange={props.onFileUpload}
            className="hidden"
          />
        </label>
        {props.uploadedDocName ? (
          <div className="mt-4 inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-gray-50 px-3 py-1.5 text-xs font-semibold text-gray-700">
            <FileCheck className="h-4 w-4 text-[#FF6F59]" />
            <span>{props.uploadedDocName}</span>
          </div>
        ) : null}
        {props.uploadError ? (
          <p className="mt-2 flex items-center justify-center gap-1 text-xs text-red-600">
            <AlertCircle className="h-3.5 w-3.5" />
            {props.uploadError}
          </p>
        ) : null}
      </div>

      <div>
        <Label htmlFor="vet-clinic" className="mb-1 block text-xs font-bold text-gray-700">
          Clínica veterinária habitual *
        </Label>
        <Input
          id="vet-clinic"
          placeholder="Nome do hospital ou clínica que costuma atender seu pet"
          value={props.vetClinic}
          onChange={(event) => props.onVetClinicChange(event.target.value)}
          className={`rounded-xl ${props.errors.vetClinic ? 'border-red-500 ring-1 ring-red-500' : 'border-gray-200'}`}
        />
        {props.errors.vetClinic ? <p className="mt-1 text-xs text-red-600">{props.errors.vetClinic}</p> : null}
      </div>
    </div>
  )
}
