import { useState } from 'react'
import type { FormEvent } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { PageMeta } from '@/components/seo/PageMeta'
import { useData } from '@/context/DataContext'
import { useToast } from '@/hooks/use-toast'
import { usePetForm } from '@/hooks/usePetForm'
import { buildPetSavePayload } from '@/lib/buildPetSavePayload'
import { PAGE_META } from '@/lib/pageMeta'
import { uploadPrivateDocument, uploadPublicMedia } from '@/services/storage'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { NEW_PET_STEP_TITLES } from '@/components/pets/newPet.constants'
import {
  getDefaultPetPhoto,
  validateNewPetStep1,
  validateNewPetStep2,
  validateNewPetStep4,
  validateNewPetStep5,
} from '@/components/pets/newPetValidation'
import { NewPetBehaviorStep } from '@/components/pets/NewPetBehaviorStep'
import { NewPetDeclarationStep } from '@/components/pets/NewPetDeclarationStep'
import { NewPetEmergencyStep } from '@/components/pets/NewPetEmergencyStep'
import { NewPetHealthStep } from '@/components/pets/NewPetHealthStep'
import { NewPetIdentityStep } from '@/components/pets/NewPetIdentityStep'
import type { Pet } from '@/types'

export default function NewPetForm() {
  const { id } = useParams<{ id: string }>()
  const { pets, currentUser } = useData()
  const existing = id
    ? (pets.find((pet) => pet.id === id && pet.ownerId === currentUser.id) ?? null)
    : null

  if (id && !existing) {
    return <p className="px-4 py-16 text-center text-[#66547A]">Pet não encontrado.</p>
  }

  return (
    <>
      <PageMeta
        title={existing ? PAGE_META.editPet.title : PAGE_META.newPet.title}
        description={existing ? PAGE_META.editPet.description : PAGE_META.newPet.description}
      />
      <PetForm key={existing?.id ?? 'new'} existing={existing} />
    </>
  )
}

function PetForm({ existing }: { existing: Pet | null }) {
  const navigate = useNavigate()
  const { addPet, updatePet, currentUser } = useData()
  const { toast } = useToast()
  const form = usePetForm(existing)
  const [step, setStep] = useState(1)
  const totalSteps = 5

  const validateCurrentStep = () => {
    if (step === 1) return validateNewPetStep1(form.name, form.breed, form.birthDate, form.weightKg)
    if (step === 2) return validateNewPetStep2(form.vetClinic, form.vaccinations, form.hasCardFile)
    if (step === 4) {
      return validateNewPetStep4(form.emergencyName, form.emergencyPhone, form.emergencyRelation)
    }
    if (step === 5) return validateNewPetStep5(form.declaredResponsibility)
    return {}
  }

  const handleNext = () => {
    const nextErrors = validateCurrentStep()
    form.setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return
    setStep((current) => Math.min(totalSteps, current + 1))
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    const nextErrors = {
      ...validateNewPetStep1(form.name, form.breed, form.birthDate, form.weightKg),
      ...validateNewPetStep2(form.vetClinic, form.vaccinations, form.hasCardFile),
      ...validateNewPetStep4(form.emergencyName, form.emergencyPhone, form.emergencyRelation),
      ...validateNewPetStep5(form.declaredResponsibility),
    }
    form.setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) {
      if (nextErrors.name || nextErrors.breed || nextErrors.birthDate || nextErrors.weightKg) setStep(1)
      else if (nextErrors.vetClinic || nextErrors.vaccines || Object.keys(nextErrors).some((key) => key.startsWith('vaccine') || key.startsWith('appliedOn') || key.startsWith('nextDueOn'))) {
        setStep(2)
      } else if (nextErrors.emergencyName || nextErrors.emergencyPhone || nextErrors.emergencyRelation) {
        setStep(4)
      }
      return
    }

    try {
      const photo = form.photoFile
        ? await uploadPublicMedia('pet-photos', currentUser.id, form.photoFile)
        : existing?.photo || getDefaultPetPhoto('', form.species)
      const vaccineCardUrl = form.vaccineFile
        ? await uploadPrivateDocument(currentUser.id, form.vaccineFile)
        : existing?.vaccineCardUrl
      const payload = buildPetSavePayload({
        name: form.name,
        species: form.species,
        breed: form.breed,
        size: form.size,
        birthDate: form.birthDate,
        weightKg: form.weightKg,
        color: form.color,
        microchip: form.microchip,
        gender: form.gender,
        isNeutered: form.isNeutered,
        isVaccinated: form.isVaccinated,
        vaccineCardUrl,
        filledVaccinations: form.filledVaccinations,
        vetClinic: form.vetClinic,
        selectedTags: form.selectedTags,
        energyLevel: form.energyLevel,
        specialNeeds: form.specialNeeds,
        fearsAndTriggers: form.fearsAndTriggers,
        emergencyName: form.emergencyName,
        emergencyPhone: form.emergencyPhone,
        emergencyRelation: form.emergencyRelation,
        photo,
      })

      if (existing) {
        await updatePet(existing.id, payload)
        navigate(`/pets/${existing.id}`)
        return
      }

      await addPet(payload)
      navigate('/pets')
    } catch (error) {
      toast({
        title: existing ? 'Não foi possível atualizar o pet' : 'Não foi possível salvar o pet',
        description: error instanceof Error ? error.message : 'Tente novamente.',
        variant: 'destructive',
      })
    }
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <div className="mb-8">
        <span className="rounded-full bg-[#EBDDFA] px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#35124A]">
          {existing ? 'Atualizar pet' : 'Cadastro de Pet'}
        </span>
        <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-[#35124A] sm:text-3xl">
          {NEW_PET_STEP_TITLES[step - 1]}
        </h1>
        <p className="mt-1 text-xs text-gray-500 sm:text-sm">
          Etapa {step} de {totalSteps}. Preencha a ficha com idade, saúde e carteirinha.
        </p>
        <div className="mt-4">
          <Progress value={(step / totalSteps) * 100} className="h-2 bg-gray-200" />
        </div>
      </div>

      <div className="card-shadow rounded-3xl border border-gray-100 bg-white p-6 sm:p-8">
        <form onSubmit={handleSubmit} className="space-y-6">
          {step === 1 && (
            <NewPetIdentityStep
              species={form.species}
              name={form.name}
              breed={form.breed}
              size={form.size}
              birthDate={form.birthDate}
              ageLabel={form.ageLabel}
              weightKg={form.weightKg}
              color={form.color}
              microchip={form.microchip}
              gender={form.gender}
              isNeutered={form.isNeutered}
              photoName={form.photoFile?.name ?? ''}
              errors={form.errors}
              onSpeciesChange={form.setSpecies}
              onNameChange={form.setName}
              onBreedChange={form.setBreed}
              onSizeChange={form.setSize}
              onBirthDateChange={form.setBirthDate}
              onWeightKgChange={form.setWeightKg}
              onColorChange={form.setColor}
              onMicrochipChange={form.setMicrochip}
              onGenderChange={form.setGender}
              onNeuteredChange={form.setIsNeutered}
              onPhotoFileChange={form.setPhotoFile}
            />
          )}
          {step === 2 && (
            <NewPetHealthStep
              vetClinic={form.vetClinic}
              vaccinations={form.vaccinations}
              vaccinePresets={form.vaccinePresets}
              uploadedDocName={form.uploadedDocName}
              uploadError={form.uploadError}
              errors={form.errors}
              onVetClinicChange={form.setVetClinic}
              onVaccinationsChange={form.setVaccinations}
              onAddVaccination={form.addVaccination}
              onFileUpload={form.handleFileUpload}
            />
          )}
          {step === 3 && (
            <NewPetBehaviorStep
              energyLevel={form.energyLevel}
              selectedTags={form.selectedTags}
              specialNeeds={form.specialNeeds}
              fearsAndTriggers={form.fearsAndTriggers}
              onEnergyLevelChange={form.setEnergyLevel}
              onToggleTag={(tag) =>
                form.setSelectedTags((current) =>
                  current.includes(tag) ? current.filter((item) => item !== tag) : [...current, tag],
                )
              }
              onSpecialNeedsChange={form.setSpecialNeeds}
              onFearsChange={form.setFearsAndTriggers}
            />
          )}
          {step === 4 && (
            <NewPetEmergencyStep
              emergencyName={form.emergencyName}
              emergencyPhone={form.emergencyPhone}
              emergencyRelation={form.emergencyRelation}
              errors={form.errors}
              onNameChange={form.setEmergencyName}
              onPhoneChange={form.setEmergencyPhone}
              onRelationChange={form.setEmergencyRelation}
            />
          )}
          {step === 5 && (
            <NewPetDeclarationStep
              declaredResponsibility={form.declaredResponsibility}
              error={form.errors.declaration}
              onDeclaredResponsibilityChange={form.setDeclaredResponsibility}
            />
          )}

          <div className="flex flex-col-reverse items-stretch justify-between gap-3 border-t border-gray-100 pt-6 sm:flex-row sm:items-center">
            {step > 1 ? (
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  form.setErrors({})
                  setStep((current) => Math.max(1, current - 1))
                  window.scrollTo({ top: 0, behavior: 'smooth' })
                }}
                className="flex items-center justify-center gap-1.5 rounded-xl border-gray-200 font-bold text-gray-700"
              >
                <ChevronLeft className="h-4 w-4" />
                Voltar
              </Button>
            ) : (
              <div />
            )}

            {step < totalSteps ? (
              <Button
                type="button"
                onClick={handleNext}
                className="btn-hover-effect flex items-center justify-center gap-1.5 rounded-xl bg-[#FF6F59] px-6 font-bold text-[#35124A] hover:bg-[#F75A42]"
              >
                Próxima Etapa
                <ChevronRight className="h-4 w-4" />
              </Button>
            ) : (
              <Button
                type="submit"
                className="btn-hover-effect rounded-xl bg-[#35124A] px-6 font-extrabold text-white shadow-md hover:bg-[#5E2B7E] sm:px-8"
              >
                {existing ? 'Salvar alterações' : 'Finalizar e Salvar Pet'}
              </Button>
            )}
          </div>
        </form>
      </div>
    </div>
  )
}
