import { useMemo, useState } from 'react'
import type { ChangeEvent } from 'react'
import { formatPetAge } from '@/lib/petAge'
import {
  createVaccinationDraft,
  derivePetVaccinated,
  vaccinePresetsForSpecies,
  type PetVaccinationDraft,
} from '@/lib/petVaccines'
import type { EnergyLevel, Pet, PetSize, PetSpecies } from '@/types'

export function usePetForm(existing?: Pet | null) {
  const [species, setSpecies] = useState<PetSpecies>(existing?.species ?? 'cachorro')
  const [name, setName] = useState(existing?.name ?? '')
  const [breed, setBreed] = useState(existing?.breed ?? '')
  const [size, setSize] = useState<PetSize>(existing?.size ?? 'Médio')
  const [birthDate, setBirthDate] = useState(existing?.birthDate ?? '')
  const [weightKg, setWeightKg] = useState(existing?.weightKg != null ? String(existing.weightKg) : '')
  const [color, setColor] = useState(existing?.color ?? '')
  const [microchip, setMicrochip] = useState(existing?.microchip ?? '')
  const [gender, setGender] = useState<'Macho' | 'Fêmea'>(existing?.gender ?? 'Macho')
  const [isNeutered, setIsNeutered] = useState(existing?.isNeutered ?? true)
  const [photoFile, setPhotoFile] = useState<File | null>(null)
  const [vaccineFile, setVaccineFile] = useState<File | null>(null)
  const [vetClinic, setVetClinic] = useState(existing?.vetClinic ?? '')
  const [vaccinations, setVaccinations] = useState<PetVaccinationDraft[]>(
    (existing?.vaccinations ?? []).map((item) => ({
      id: item.id,
      vaccineName: item.vaccineName,
      appliedOn: item.appliedOn,
      nextDueOn: item.nextDueOn ?? '',
      batchCode: item.batchCode,
      veterinarianName: item.veterinarianName,
    })) ?? [],
  )
  const [uploadedDocName, setUploadedDocName] = useState(existing?.vaccineCardUrl ? 'Carteirinha já enviada' : '')
  const [uploadError, setUploadError] = useState('')
  const [selectedTags, setSelectedTags] = useState<string[]>(
    existing?.behaviorTags ?? ['Sociável com outros animais', 'Adora crianças'],
  )
  const [energyLevel, setEnergyLevel] = useState<EnergyLevel>(existing?.energyLevel ?? 'Médio')
  const [specialNeeds, setSpecialNeeds] = useState(existing?.specialNeeds ?? '')
  const [fearsAndTriggers, setFearsAndTriggers] = useState(existing?.fearsAndTriggers ?? '')
  const [emergencyName, setEmergencyName] = useState(existing?.emergencyContact.name ?? '')
  const [emergencyPhone, setEmergencyPhone] = useState(existing?.emergencyContact.phone ?? '')
  const [emergencyRelation, setEmergencyRelation] = useState(existing?.emergencyContact.relationship ?? '')
  const [declaredResponsibility, setDeclaredResponsibility] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})

  const ageLabel = useMemo(() => formatPetAge(birthDate, existing?.age), [birthDate, existing?.age])
  const vaccinePresets = vaccinePresetsForSpecies(species)
  const hasCardFile = Boolean(vaccineFile || existing?.vaccineCardUrl)

  const handleFileUpload = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    setUploadError('')
    if (!file) return
    if (file.size > 5 * 1024 * 1024) {
      setUploadError('O arquivo deve ter no máximo 5MB.')
      return
    }
    const validTypes = ['application/pdf', 'image/jpeg', 'image/png', 'image/jpg']
    if (!validTypes.includes(file.type)) {
      setUploadError('Formato inválido. Envie PDF, PNG ou JPG.')
      return
    }
    setUploadedDocName(file.name)
    setVaccineFile(file)
  }

  const filledVaccinations = vaccinations.filter((item) => item.vaccineName.trim() && item.appliedOn)

  return {
    species, setSpecies, name, setName, breed, setBreed, size, setSize,
    birthDate, setBirthDate, weightKg, setWeightKg, color, setColor, microchip, setMicrochip,
    gender, setGender, isNeutered, setIsNeutered, photoFile, setPhotoFile, vaccineFile,
    vetClinic, setVetClinic, vaccinations, setVaccinations, uploadedDocName, uploadError,
    selectedTags, setSelectedTags, energyLevel, setEnergyLevel, specialNeeds, setSpecialNeeds,
    fearsAndTriggers, setFearsAndTriggers, emergencyName, setEmergencyName, emergencyPhone,
    setEmergencyPhone, emergencyRelation, setEmergencyRelation, declaredResponsibility,
    setDeclaredResponsibility, errors, setErrors, ageLabel, vaccinePresets, hasCardFile,
    handleFileUpload, filledVaccinations,
    isVaccinated: derivePetVaccinated(filledVaccinations, hasCardFile),
    addVaccination: (vaccineName?: string) =>
      setVaccinations((current) => [...current, createVaccinationDraft(vaccineName)]),
  }
}
