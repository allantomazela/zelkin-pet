import { useState } from 'react'
import type { ChangeEvent, FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useData } from '@/context/DataContext'
import { useToast } from '@/hooks/use-toast'
import { uploadPrivateDocument, uploadPublicMedia } from '@/services/storage'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { NEW_PET_STEP_TITLES } from '@/components/pets/newPet.constants'
import {
  getDefaultPetPhoto,
  validateNewPetStep1,
  validateNewPetStep2,
  validateNewPetStep4,
} from '@/components/pets/newPetValidation'
import { NewPetBehaviorStep } from '@/components/pets/NewPetBehaviorStep'
import { NewPetEmergencyStep } from '@/components/pets/NewPetEmergencyStep'
import { NewPetHealthStep } from '@/components/pets/NewPetHealthStep'
import { NewPetIdentityStep } from '@/components/pets/NewPetIdentityStep'
import type { EnergyLevel, PetSize, PetSpecies } from '@/types'

export default function NewPetForm() {
  const navigate = useNavigate()
  const { addPet, currentUser } = useData()
  const { toast } = useToast()
  const [step, setStep] = useState(1)
  const totalSteps = 4

  const [species, setSpecies] = useState<PetSpecies>('cachorro')
  const [name, setName] = useState('')
  const [breed, setBreed] = useState('')
  const [size, setSize] = useState<PetSize>('Médio')
  const [age, setAge] = useState('')
  const [gender, setGender] = useState<'Macho' | 'Fêmea'>('Macho')
  const [isNeutered, setIsNeutered] = useState(true)
  const [photoFile, setPhotoFile] = useState<File | null>(null)
  const [vaccineFile, setVaccineFile] = useState<File | null>(null)
  const [vetClinic, setVetClinic] = useState('')
  const [hasV8, setHasV8] = useState(true)
  const [hasRabies, setHasRabies] = useState(true)
  const [uploadedDocName, setUploadedDocName] = useState('')
  const [uploadError, setUploadError] = useState('')
  const [selectedTags, setSelectedTags] = useState<string[]>(['Sociável com outros animais', 'Adora crianças'])
  const [energyLevel, setEnergyLevel] = useState<EnergyLevel>('Médio')
  const [specialNeeds, setSpecialNeeds] = useState('')
  const [fearsAndTriggers, setFearsAndTriggers] = useState('')
  const [emergencyName, setEmergencyName] = useState('')
  const [emergencyPhone, setEmergencyPhone] = useState('')
  const [emergencyRelation, setEmergencyRelation] = useState('')
  const [errors, setErrors] = useState<Record<string, string>>({})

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

  const validateCurrentStep = () => {
    if (step === 1) return validateNewPetStep1(name, breed, age)
    if (step === 2) return validateNewPetStep2(vetClinic)
    if (step === 4) return validateNewPetStep4(emergencyName, emergencyPhone, emergencyRelation)
    return {}
  }

  const handleNext = () => {
    const nextErrors = validateCurrentStep()
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return
    setStep((current) => Math.min(totalSteps, current + 1))
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    const nextErrors = validateNewPetStep4(emergencyName, emergencyPhone, emergencyRelation)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    try {
      const photo = photoFile
        ? await uploadPublicMedia('pet-photos', currentUser.id, photoFile)
        : getDefaultPetPhoto('', species)
      const vaccineCardUrl = vaccineFile
        ? await uploadPrivateDocument(currentUser.id, vaccineFile)
        : undefined

      await addPet({
        name,
        species,
        breed,
        size,
        age,
        gender,
        isNeutered,
        isVaccinated: hasV8 && hasRabies,
        vaccineCardUrl,
        vetClinic,
        behaviorTags: selectedTags,
        energyLevel,
        specialNeeds: specialNeeds.trim() || undefined,
        fearsAndTriggers: fearsAndTriggers.trim() || undefined,
        emergencyContact: {
          name: emergencyName,
          phone: emergencyPhone,
          relationship: emergencyRelation,
        },
        photo,
      })
      navigate('/pets')
    } catch (error) {
      toast({
        title: 'Não foi possível salvar o pet',
        description: error instanceof Error ? error.message : 'Tente novamente.',
        variant: 'destructive',
      })
    }
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-10">
      <div className="mb-8">
        <span className="text-xs font-bold uppercase tracking-wider text-[#35124A] bg-[#EBDDFA] px-3 py-1 rounded-full">
          Cadastro de Pet
        </span>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#35124A] tracking-tight mt-2">
          {NEW_PET_STEP_TITLES[step - 1]}
        </h1>
        <p className="text-xs sm:text-sm text-gray-500 mt-1">
          Etapa {step} de {totalSteps} — Preencha com carinho para garantir o melhor atendimento.
        </p>
        <div className="mt-4">
          <Progress value={(step / totalSteps) * 100} className="h-2 bg-gray-200" />
        </div>
      </div>

      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-100 card-shadow">
        <form onSubmit={handleSubmit} className="space-y-6">
          {step === 1 && (
            <NewPetIdentityStep
              species={species}
              name={name}
              breed={breed}
              size={size}
              age={age}
              gender={gender}
              isNeutered={isNeutered}
              photoName={photoFile?.name ?? ''}
              errors={errors}
              onSpeciesChange={setSpecies}
              onNameChange={setName}
              onBreedChange={setBreed}
              onSizeChange={setSize}
              onAgeChange={setAge}
              onGenderChange={setGender}
              onNeuteredChange={setIsNeutered}
              onPhotoFileChange={setPhotoFile}
            />
          )}
          {step === 2 && (
            <NewPetHealthStep
              vetClinic={vetClinic}
              hasV8={hasV8}
              hasRabies={hasRabies}
              uploadedDocName={uploadedDocName}
              uploadError={uploadError}
              clinicError={errors.vetClinic}
              onVetClinicChange={setVetClinic}
              onHasV8Change={setHasV8}
              onHasRabiesChange={setHasRabies}
              onFileUpload={handleFileUpload}
            />
          )}
          {step === 3 && (
            <NewPetBehaviorStep
              energyLevel={energyLevel}
              selectedTags={selectedTags}
              specialNeeds={specialNeeds}
              fearsAndTriggers={fearsAndTriggers}
              onEnergyLevelChange={setEnergyLevel}
              onToggleTag={(tag) =>
                setSelectedTags((current) =>
                  current.includes(tag) ? current.filter((item) => item !== tag) : [...current, tag],
                )
              }
              onSpecialNeedsChange={setSpecialNeeds}
              onFearsChange={setFearsAndTriggers}
            />
          )}
          {step === 4 && (
            <NewPetEmergencyStep
              emergencyName={emergencyName}
              emergencyPhone={emergencyPhone}
              emergencyRelation={emergencyRelation}
              errors={errors}
              onNameChange={setEmergencyName}
              onPhoneChange={setEmergencyPhone}
              onRelationChange={setEmergencyRelation}
            />
          )}

          <div className="flex flex-col-reverse items-stretch justify-between gap-3 border-t border-gray-100 pt-6 sm:flex-row sm:items-center">
            {step > 1 ? (
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setErrors({})
                  setStep((current) => Math.max(1, current - 1))
                  window.scrollTo({ top: 0, behavior: 'smooth' })
                }}
                className="rounded-xl border-gray-200 text-gray-700 font-bold flex items-center justify-center gap-1.5"
              >
                <ChevronLeft className="w-4 h-4" />
                Voltar
              </Button>
            ) : (
              <div />
            )}

            {step < totalSteps ? (
              <Button
                type="button"
                onClick={handleNext}
                className="bg-[#FF6F59] hover:bg-[#F75A42] text-[#35124A] font-bold rounded-xl px-6 flex items-center justify-center gap-1.5 btn-hover-effect"
              >
                Próxima Etapa
                <ChevronRight className="w-4 h-4" />
              </Button>
            ) : (
              <Button
                type="submit"
                className="bg-[#35124A] hover:bg-[#5E2B7E] text-white font-extrabold rounded-xl px-6 sm:px-8 shadow-md btn-hover-effect"
              >
                Finalizar e Salvar Pet
              </Button>
            )}
          </div>
        </form>
      </div>
    </div>
  )
}
