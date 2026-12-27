import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { formatPetAge } from '@/lib/petAge'
import { isVaccinationCurrent } from '@/lib/petVaccines'
import { createVaccineCardSignedUrl } from '@/services/storage'
import type { Pet } from '@/types'

interface PetVaccineCardPanelProps {
  pet: Pet
}

export function PetVaccineCardPanel({ pet }: PetVaccineCardPanelProps) {
  const [opening, setOpening] = useState(false)
  const [error, setError] = useState('')

  const openCard = async () => {
    if (!pet.vaccineCardUrl) return
    setOpening(true)
    setError('')
    try {
      const url = await createVaccineCardSignedUrl(pet.vaccineCardUrl)
      window.open(url, '_blank', 'noopener,noreferrer')
    } catch (openError) {
      setError(openError instanceof Error ? openError.message : 'Não foi possível abrir a carteirinha.')
    } finally {
      setOpening(false)
    }
  }

  return (
    <div className="space-y-3 rounded-2xl border border-gray-100 bg-[#FAF5FC] p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm font-bold text-[#35124A]">Carteirinha de vacinação</p>
        {pet.vaccineCardUrl ? (
          <Button type="button" variant="outline" disabled={opening} onClick={() => void openCard()}>
            {opening ? 'Abrindo...' : 'Ver arquivo enviado'}
          </Button>
        ) : (
          <p className="text-xs text-[#66547A]">Nenhum arquivo físico enviado.</p>
        )}
      </div>
      {error ? <p className="text-xs text-red-600">{error}</p> : null}
      {(pet.vaccinations ?? []).length === 0 ? (
        <p className="text-xs text-[#66547A]">Nenhuma vacina preenchida na carteirinha virtual.</p>
      ) : (
        <div className="space-y-2">
          {pet.vaccinations.map((item) => (
            <div key={item.id} className="rounded-xl border border-white bg-white p-3 text-xs text-[#35124A]">
              <p className="font-bold">{item.vaccineName}</p>
              <p>Aplicada em {formatDate(item.appliedOn)}</p>
              <p>
                Próxima dose: {item.nextDueOn ? formatDate(item.nextDueOn) : 'não informada'}
                {item.nextDueOn && !isVaccinationCurrent(item.nextDueOn) ? ' · vencida' : ''}
              </p>
              {item.veterinarianName ? <p>Veterinário: {item.veterinarianName}</p> : null}
              {item.batchCode ? <p>Lote: {item.batchCode}</p> : null}
            </div>
          ))}
        </div>
      )}
      <p className="text-[11px] text-[#66547A]">
        Idade atual: {formatPetAge(pet.birthDate, pet.age)}
        {pet.healthDeclaredAt ? ' · Tutor declarou responsabilidade pelos dados.' : ''}
      </p>
    </div>
  )
}

function formatDate(value: string) {
  const [year, month, day] = value.split('-')
  return `${day}/${month}/${year}`
}
