import { Label } from '@/components/ui/label'
import { RegistrationFieldError } from '@/components/registration/RegistrationFieldError'

interface DocumentUploadFieldProps {
  id: string
  label: string
  hint: string
  fileName: string
  error?: string
  onFileChange: (file: File | null) => void
}

export function DocumentUploadField({
  id,
  label,
  hint,
  fileName,
  error,
  onFileChange,
}: DocumentUploadFieldProps) {
  return (
    <div>
      <Label htmlFor={id}>{label}</Label>
      <input
        id={id}
        type="file"
        accept="image/jpeg,image/png,image/webp,application/pdf"
        className="mt-1 block w-full text-sm text-[#66547A] file:mr-3 file:rounded-xl file:border-0 file:bg-[#EBDDFA] file:px-3 file:py-2 file:text-sm file:font-semibold file:text-[#35124A]"
        onChange={(event) => onFileChange(event.target.files?.[0] ?? null)}
      />
      <p className="mt-1 text-xs text-[#66547A]">{fileName || hint}</p>
      <RegistrationFieldError message={error} />
    </div>
  )
}
