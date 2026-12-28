import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { RegistrationFieldError } from '@/components/registration/RegistrationFieldError'
import { WalkerSizeFields } from '@/components/dogWalker/WalkerSizeFields'
import { WALK_DURATION_OPTIONS } from '@/lib/dogWalker'
import type { PetSize } from '@/types'

interface WalkerPracticeStepProps {
  acceptedSizes: PetSize[]
  maxDogs: number
  durationMinutes: number
  availableWeekdays: boolean
  availableWeekends: boolean
  offersPickup: boolean
  bio: string
  errors: Record<string, string>
  onAcceptedSizesChange: (sizes: PetSize[]) => void
  onMaxDogsChange: (value: number) => void
  onDurationMinutesChange: (value: number) => void
  onAvailableWeekdaysChange: (value: boolean) => void
  onAvailableWeekendsChange: (value: boolean) => void
  onOffersPickupChange: (value: boolean) => void
  onBioChange: (value: string) => void
}

export function WalkerPracticeStep(props: WalkerPracticeStepProps) {
  return (
    <div className="space-y-4">
      <WalkerSizeFields acceptedSizes={props.acceptedSizes} onChange={props.onAcceptedSizesChange} />
      <RegistrationFieldError message={props.errors.acceptedSizes} />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor="walkerMaxDogs">Cães por passeio</Label>
          <Input
            id="walkerMaxDogs"
            type="number"
            min={1}
            max={6}
            value={props.maxDogs}
            onChange={(event) => props.onMaxDogsChange(Number(event.target.value))}
          />
          <RegistrationFieldError message={props.errors.maxDogs} />
        </div>
        <div>
          <Label htmlFor="walkerDuration">Duração do passeio</Label>
          <select
            id="walkerDuration"
            className="mt-1 flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
            value={props.durationMinutes}
            onChange={(event) => props.onDurationMinutesChange(Number(event.target.value))}
          >
            {WALK_DURATION_OPTIONS.map((minutes) => (
              <option key={minutes} value={minutes}>
                {minutes} minutos
              </option>
            ))}
          </select>
          <RegistrationFieldError message={props.errors.durationMinutes} />
        </div>
      </div>
      <label className="flex items-start gap-3 text-sm text-[#35124A]">
        <Checkbox
          checked={props.availableWeekdays}
          onCheckedChange={(value) => props.onAvailableWeekdaysChange(value === true)}
        />
        <span>Atendo em dias úteis.</span>
      </label>
      <label className="flex items-start gap-3 text-sm text-[#35124A]">
        <Checkbox
          checked={props.availableWeekends}
          onCheckedChange={(value) => props.onAvailableWeekendsChange(value === true)}
        />
        <span>Atendo aos fins de semana.</span>
      </label>
      <RegistrationFieldError message={props.errors.availability} />
      <label className="flex items-start gap-3 text-sm text-[#35124A]">
        <Checkbox
          checked={props.offersPickup}
          onCheckedChange={(value) => props.onOffersPickupChange(value === true)}
        />
        <span>Posso buscar o cão em casa.</span>
      </label>
      <div>
        <Label htmlFor="walkerBio">Como você passeia</Label>
        <Textarea
          id="walkerBio"
          rows={4}
          value={props.bio}
          onChange={(event) => props.onBioChange(event.target.value)}
          placeholder="Conte a região, o ritmo do passeio e como o tutor pode combinar o horário."
        />
        <RegistrationFieldError message={props.errors.bio} />
      </div>
    </div>
  )
}
