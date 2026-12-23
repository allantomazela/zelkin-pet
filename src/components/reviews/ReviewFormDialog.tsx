import type { FormEvent } from 'react'
import { Star } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { StarSelector } from '@/components/reviews/StarSelector'

interface ReviewFormDialogProps {
  open: boolean
  isHost: boolean
  hostBehavior: number
  hostMedical: number
  hostPunctuality: number
  hostComment: string
  tutorCare: number
  tutorCleanliness: number
  tutorCommunication: number
  tutorSafety: number
  tutorComment: string
  onOpenChange: (open: boolean) => void
  onHostBehaviorChange: (value: number) => void
  onHostMedicalChange: (value: number) => void
  onHostPunctualityChange: (value: number) => void
  onHostCommentChange: (value: string) => void
  onTutorCareChange: (value: number) => void
  onTutorCleanlinessChange: (value: number) => void
  onTutorCommunicationChange: (value: number) => void
  onTutorSafetyChange: (value: number) => void
  onTutorCommentChange: (value: string) => void
  onSubmit: (event: FormEvent) => void
}

export function ReviewFormDialog(props: ReviewFormDialogProps) {
  return (
    <Dialog open={props.open} onOpenChange={props.onOpenChange}>
      <DialogContent className="max-w-lg rounded-3xl bg-white p-6 sm:p-8 max-h-[90dvh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-xl font-extrabold text-gray-900 flex items-center gap-2">
            <Star className="w-5 h-5 text-[#EAB308]" />
            {props.isHost ? 'Avaliar Tutor e Hóspede Pet' : 'Avaliar Anfitrião e Acomodação'}
          </DialogTitle>
          <DialogDescription className="text-xs text-gray-500">
            Sua avaliação permanecerá sigilosa até que ambas as partes concluam.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={props.onSubmit} className="space-y-5 pt-3">
          {props.isHost ? (
            <div className="space-y-4">
              <RatingField
                label="Comportamento do Pet (Sociabilidade e Adaptação)"
                value={props.hostBehavior}
                onChange={props.onHostBehaviorChange}
              />
              <RatingField
                label="Precisão das Informações Médicas e Rotina"
                value={props.hostMedical}
                onChange={props.onHostMedicalChange}
              />
              <RatingField
                label="Pontualidade e Comunicação do Tutor"
                value={props.hostPunctuality}
                onChange={props.onHostPunctualityChange}
              />
              <CommentField
                label="Comentário para o Tutor (Ficará oculto temporariamente) *"
                placeholder="Conte como foi hospedar este pet e a convivência..."
                value={props.hostComment}
                onChange={props.onHostCommentChange}
              />
            </div>
          ) : (
            <div className="space-y-4">
              <RatingField
                label="Cuidado e Carinho com o Pet"
                value={props.tutorCare}
                onChange={props.onTutorCareChange}
              />
              <RatingField
                label="Limpeza e Higiene do Espaço"
                value={props.tutorCleanliness}
                onChange={props.onTutorCleanlinessChange}
              />
              <RatingField
                label="Comunicação & Diário de Bordo com Fotos"
                value={props.tutorCommunication}
                onChange={props.onTutorCommunicationChange}
              />
              <RatingField
                label="Segurança das Instalações (Telas, Muros e Portões)"
                value={props.tutorSafety}
                onChange={props.onTutorSafetyChange}
              />
              <CommentField
                label="Comentário para o Anfitrião (Ficará oculto temporariamente) *"
                placeholder="Conte como seu pet foi recebido, se ficou feliz..."
                value={props.tutorComment}
                onChange={props.onTutorCommentChange}
              />
            </div>
          )}

          <div className="pt-4 border-t border-gray-100 flex items-center justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => props.onOpenChange(false)}
              className="rounded-xl text-xs"
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              className="bg-[#FF6F59] hover:bg-[#F75A42] text-[#35124A] font-bold rounded-xl text-xs px-6"
            >
              Enviar Avaliação Sigilosa
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}

function RatingField({
  label,
  value,
  onChange,
}: {
  label: string
  value: number
  onChange: (value: number) => void
}) {
  return (
    <div>
      <Label className="text-xs font-bold text-gray-700 block mb-1">{label}</Label>
      <StarSelector value={value} onChange={onChange} />
    </div>
  )
}

function CommentField({
  label,
  placeholder,
  value,
  onChange,
}: {
  label: string
  placeholder: string
  value: string
  onChange: (value: string) => void
}) {
  return (
    <div>
      <Label className="text-xs font-bold text-gray-700 block mb-1">{label}</Label>
      <Textarea
        rows={3}
        placeholder={placeholder}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="rounded-xl text-xs"
        required
      />
    </div>
  )
}
