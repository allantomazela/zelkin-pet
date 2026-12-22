import type { FormEvent } from 'react'
import { Camera } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'

export type PetMood = 'feliz' | 'satisfeito' | 'neutro' | 'cansado'

interface DailyLogDialogProps {
  open: boolean
  photoName: string
  mood: PetMood
  notes: string
  feeding: string
  medication: string
  onOpenChange: (open: boolean) => void
  onPhotoFileChange: (file: File | null) => void
  onMoodChange: (value: PetMood) => void
  onNotesChange: (value: string) => void
  onFeedingChange: (value: string) => void
  onMedicationChange: (value: string) => void
  onSubmit: (event: FormEvent) => void
}

const MOOD_OPTIONS: { id: PetMood; label: string }[] = [
  { id: 'feliz', label: 'Feliz 😄' },
  { id: 'satisfeito', label: 'Satisfeito 😌' },
  { id: 'neutro', label: 'Neutro 😐' },
  { id: 'cansado', label: 'Cansadinho 😴' },
]

export function DailyLogDialog(props: DailyLogDialogProps) {
  return (
    <Dialog open={props.open} onOpenChange={props.onOpenChange}>
      <DialogContent className="max-w-lg rounded-3xl p-6 bg-white">
        <DialogHeader>
          <DialogTitle className="text-xl font-extrabold text-gray-900 flex items-center gap-2">
            <Camera className="w-5 h-5 text-[#FF6F59]" />
            Atualização do Dia (Diário de Bordo)
          </DialogTitle>
          <DialogDescription className="text-xs text-gray-500">
            Publique fotos, estado de humor e rotina do pet para tranquilizar o tutor.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={props.onSubmit} className="space-y-4 pt-2">
          <div>
            <Label className="text-xs font-bold text-gray-700 block mb-1">
              Foto do Pet (opcional)
            </Label>
            <Input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={(event) => props.onPhotoFileChange(event.target.files?.[0] ?? null)}
              className="rounded-xl text-xs"
            />
            {props.photoName ? (
              <p className="text-xs text-gray-500 mt-1">Arquivo selecionado: {props.photoName}</p>
            ) : null}
          </div>

          <div>
            <Label className="text-xs font-bold text-gray-700 block mb-1">Estado de Humor do Pet</Label>
            <div className="grid grid-cols-4 gap-2">
              {MOOD_OPTIONS.map((mood) => (
                <button
                  key={mood.id}
                  type="button"
                  onClick={() => props.onMoodChange(mood.id)}
                  className={`py-2 px-1 rounded-xl text-xs font-bold border transition-all ${
                    props.mood === mood.id
                      ? 'bg-[#EBDDFA] border-[#FF6F59] text-[#35124A]'
                      : 'border-gray-200 text-gray-600'
                  }`}
                >
                  {mood.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <Label className="text-xs font-bold text-gray-700 block mb-1">
              Relato do Dia para o Tutor *
            </Label>
            <Textarea
              rows={3}
              placeholder="Conte o que ele aprontou de bom hoje..."
              value={props.notes}
              onChange={(event) => props.onNotesChange(event.target.value)}
              className="rounded-xl text-xs"
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <Label className="text-xs font-bold text-gray-700 block mb-1">
                Registro de Alimentação
              </Label>
              <Input
                value={props.feeding}
                onChange={(event) => props.onFeedingChange(event.target.value)}
                className="rounded-xl text-xs"
              />
            </div>
            <div>
              <Label className="text-xs font-bold text-gray-700 block mb-1">Medicação Ministrada</Label>
              <Input
                placeholder="Ex: Colírio às 10h"
                value={props.medication}
                onChange={(event) => props.onMedicationChange(event.target.value)}
                className="rounded-xl text-xs"
              />
            </div>
          </div>

          <div className="pt-2 flex justify-end gap-2">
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
              className="bg-[#FF6F59] hover:bg-[#F75A42] text-[#35124A] font-bold rounded-xl text-xs"
            >
              Publicar no Chat
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
