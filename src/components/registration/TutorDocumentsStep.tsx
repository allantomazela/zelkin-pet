import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { DocumentUploadField } from '@/components/registration/DocumentUploadField'
import { RegistrationFieldError } from '@/components/registration/RegistrationFieldError'

interface TutorDocumentsStepProps {
  idDocumentType: 'rg' | 'cnh'
  idFrontName: string
  selfieName: string
  errors: Record<string, string>
  onTypeChange: (value: 'rg' | 'cnh') => void
  onIdFrontChange: (file: File | null) => void
  onSelfieChange: (file: File | null) => void
}

export function TutorDocumentsStep(props: TutorDocumentsStepProps) {
  return (
    <div className="space-y-4">
      <div>
        <Label htmlFor="idDocumentType">Tipo de documento</Label>
        <Select value={props.idDocumentType} onValueChange={(value) => props.onTypeChange(value as 'rg' | 'cnh')}>
          <SelectTrigger id="idDocumentType">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="rg">RG</SelectItem>
            <SelectItem value="cnh">CNH</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <DocumentUploadField
        id="idFront"
        label="Foto do documento"
        hint="Envie a frente do RG ou da CNH, nítida e sem cortes."
        fileName={props.idFrontName}
        error={props.errors.idFront}
        onFileChange={props.onIdFrontChange}
      />
      <DocumentUploadField
        id="selfie"
        label="Selfie com o documento"
        hint="Mostre o rosto e o documento na mesma foto."
        fileName={props.selfieName}
        error={props.errors.selfie}
        onFileChange={props.onSelfieChange}
      />
      <RegistrationFieldError message={props.errors.documents} />
    </div>
  )
}
