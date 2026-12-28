import { Dog } from 'lucide-react'
import { PetVaccineCardPanel } from '@/components/pets/PetVaccineCardPanel'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { formatPetAge } from '@/lib/petAge'
import type { Pet } from '@/types'

interface HostPetProfileModalProps {
  pet: Pet | null
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function HostPetProfileModal({ pet, open, onOpenChange }: HostPetProfileModalProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] max-w-xl overflow-y-auto rounded-3xl bg-white p-6">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-xl font-extrabold text-gray-900">
            <Dog className="h-5 w-5 text-[#FF6F59]" />
            Ficha médica e comportamental do pet
          </DialogTitle>
          <DialogDescription className="text-xs text-gray-500">
            Analise idade, saúde e carteirinha antes de aceitar a hospedagem.
          </DialogDescription>
        </DialogHeader>

        {pet ? (
          <div className="space-y-4 pt-2">
            <div className="flex items-center gap-4 rounded-2xl border border-gray-100 bg-[#FAF5FC] p-4">
              <img
                src={pet.photo}
                alt={pet.name}
                className="h-16 w-16 rounded-2xl object-cover ring-2 ring-[#FF6F59]"
              />
              <div>
                <h3 className="text-lg font-extrabold text-gray-900">{pet.name}</h3>
                <p className="text-xs text-gray-500">
                  {pet.breed} • {formatPetAge(pet.birthDate, pet.age)} • Porte {pet.size}
                  {pet.weightKg ? ` • ${pet.weightKg} kg` : ''}
                </p>
                <div className="mt-1 flex flex-wrap gap-2">
                  <Badge className="bg-[#EBDDFA] text-[10px] text-[#35124A]">
                    {pet.isNeutered ? 'Castrado' : 'Não castrado'}
                  </Badge>
                  <Badge
                    className={`text-[10px] ${
                      pet.isVaccinated ? 'bg-[#EBDDFA] text-[#35124A]' : 'bg-red-100 text-red-700'
                    }`}
                  >
                    {pet.isVaccinated ? 'Vacinas em dia' : 'Vacinas pendentes'}
                  </Badge>
                </div>
              </div>
            </div>

            <div className="space-y-2 rounded-2xl border border-gray-100 bg-white p-4 text-xs">
              <p className="text-[11px] font-bold uppercase tracking-wider text-gray-900">
                Informações clínicas
              </p>
              <p>
                <strong>Clínica habitual:</strong> {pet.vetClinic}
              </p>
              {pet.color?.trim() ? (
                <p>
                  <strong>Cor:</strong> {pet.color}
                </p>
              ) : null}
              {pet.microchip?.trim() ? (
                <p>
                  <strong>Microchip:</strong> {pet.microchip}
                </p>
              ) : null}
              {pet.specialNeeds ? (
                <p className="rounded-xl border border-amber-200 bg-amber-50 p-2 text-amber-800">
                  <strong>Cuidados/medicação:</strong> {pet.specialNeeds}
                </p>
              ) : null}
            </div>

            <PetVaccineCardPanel pet={pet} />

            <div className="space-y-2 rounded-2xl border border-gray-100 bg-white p-4 text-xs">
              <p className="text-[11px] font-bold uppercase tracking-wider text-gray-900">
                Comportamento e energia
              </p>
              <p>
                <strong>Nível de energia:</strong> {pet.energyLevel}
              </p>
              <div className="mt-1 flex flex-wrap gap-1">
                {pet.behaviorTags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-md bg-[#EBDDFA] px-2.5 py-0.5 text-[11px] font-semibold text-[#35124A]"
                  >
                    {tag}
                  </span>
                ))}
              </div>
              {pet.fearsAndTriggers ? (
                <p className="pt-1 text-gray-500">
                  <strong>Gatilhos:</strong> {pet.fearsAndTriggers}
                </p>
              ) : null}
            </div>

            <div className="space-y-1 rounded-2xl border border-gray-100 bg-white p-4 text-xs">
              <p className="text-[11px] font-bold uppercase tracking-wider text-gray-900">
                Contato de emergência
              </p>
              <p>
                {pet.emergencyContact.name} ({pet.emergencyContact.relationship}) —{' '}
                <strong>{pet.emergencyContact.phone}</strong>
              </p>
            </div>

            <div className="flex justify-end pt-2">
              <Button
                onClick={() => onOpenChange(false)}
                className="rounded-xl bg-[#FF6F59] text-xs font-bold text-[#35124A]"
              >
                Fechar ficha
              </Button>
            </div>
          </div>
        ) : null}
      </DialogContent>
    </Dialog>
  )
}
