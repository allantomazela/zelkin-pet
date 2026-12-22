import { Dog } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import type { Pet } from '@/types'

interface HostPetProfileModalProps {
  pet: Pet | null
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function HostPetProfileModal({ pet, open, onOpenChange }: HostPetProfileModalProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl rounded-3xl p-6 bg-white">
        <DialogHeader>
          <DialogTitle className="text-xl font-extrabold text-gray-900 flex items-center gap-2">
            <Dog className="w-5 h-5 text-[#FF6F59]" />
            Ficha Médica & Comportamental do Pet
          </DialogTitle>
          <DialogDescription className="text-xs text-gray-500">
            Analise cuidadosamente antes de aceitar a hospedagem.
          </DialogDescription>
        </DialogHeader>

        {pet && (
          <div className="space-y-4 pt-2">
            <div className="flex items-center gap-4 bg-[#FAF5FC] p-4 rounded-2xl border border-gray-100">
              <img
                src={pet.photo}
                alt={pet.name}
                className="w-16 h-16 rounded-2xl object-cover ring-2 ring-[#FF6F59]"
              />
              <div>
                <h3 className="font-extrabold text-lg text-gray-900">{pet.name}</h3>
                <p className="text-xs text-gray-500">
                  {pet.breed} • {pet.age} • Porte {pet.size}
                </p>
                <div className="flex gap-2 mt-1">
                  <Badge className="bg-[#EBDDFA] text-[#35124A] text-[10px]">
                    {pet.isNeutered ? 'Castrado' : 'Não Castrado'}
                  </Badge>
                  <Badge
                    className={`text-[10px] ${
                      pet.isVaccinated ? 'bg-[#EBDDFA] text-[#35124A]' : 'bg-red-100 text-red-700'
                    }`}
                  >
                    {pet.isVaccinated ? 'Vacinas V8/V10 e Raiva Ok' : 'Vacinas Pendentes'}
                  </Badge>
                </div>
              </div>
            </div>

            <div className="p-4 bg-white rounded-2xl border border-gray-100 space-y-2 text-xs">
              <p className="font-bold text-gray-900 uppercase tracking-wider text-[11px]">
                Informações Clínicas
              </p>
              <p>
                <strong>Clínica Habitual:</strong> {pet.vetClinic}
              </p>
              <p>
                <strong>Documento:</strong> {pet.vaccineCardUrl || 'carteira.pdf'}
              </p>
              {pet.specialNeeds && (
                <p className="text-amber-800 bg-amber-50 p-2 rounded-xl border border-amber-200">
                  <strong>Cuidados/Medicação:</strong> {pet.specialNeeds}
                </p>
              )}
            </div>

            <div className="p-4 bg-white rounded-2xl border border-gray-100 space-y-2 text-xs">
              <p className="font-bold text-gray-900 uppercase tracking-wider text-[11px]">
                Comportamento & Energia
              </p>
              <p>
                <strong>Nível de Energia:</strong> {pet.energyLevel}
              </p>
              <div className="flex flex-wrap gap-1 mt-1">
                {pet.behaviorTags.map((tag) => (
                  <span
                    key={tag}
                    className="text-[11px] bg-[#EBDDFA] text-[#35124A] px-2.5 py-0.5 rounded-md font-semibold"
                  >
                    {tag}
                  </span>
                ))}
              </div>
              {pet.fearsAndTriggers && (
                <p className="text-gray-500 pt-1">
                  <strong>Gatilhos:</strong> {pet.fearsAndTriggers}
                </p>
              )}
            </div>

            <div className="p-4 bg-white rounded-2xl border border-gray-100 space-y-1 text-xs">
              <p className="font-bold text-gray-900 uppercase tracking-wider text-[11px]">
                Contato de Emergência
              </p>
              <p>
                {pet.emergencyContact.name} ({pet.emergencyContact.relationship}) —{' '}
                <strong>{pet.emergencyContact.phone}</strong>
              </p>
            </div>

            <div className="pt-2 flex justify-end">
              <Button
                onClick={() => onOpenChange(false)}
                className="bg-[#FF6F59] text-[#35124A] font-bold rounded-xl text-xs"
              >
                Fechar Ficha
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}
