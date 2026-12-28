import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { HostAcceptedSpeciesFields } from '@/components/host/HostAcceptedSpeciesFields'
import { RegistrationFieldError } from '@/components/registration/RegistrationFieldError'
import type { PetSpecies } from '@/types'

interface VetPracticeStepProps {
  acceptedSpecies: PetSpecies[]
  bio: string
  offersEmergency: boolean
  offers24h: boolean
  homeVisits: boolean
  errors: Record<string, string>
  onAcceptedSpeciesChange: (species: PetSpecies[]) => void
  onBioChange: (value: string) => void
  onOffersEmergencyChange: (value: boolean) => void
  onOffers24hChange: (value: boolean) => void
  onHomeVisitsChange: (value: boolean) => void
}

export function VetPracticeStep(props: VetPracticeStepProps) {
  return (
    <div className="space-y-4">
      <HostAcceptedSpeciesFields
        acceptedSpecies={props.acceptedSpecies}
        onChange={props.onAcceptedSpeciesChange}
      />
      <RegistrationFieldError message={props.errors.acceptedSpecies} />
      <div>
        <Label htmlFor="vetBio">Como você atende</Label>
        <Textarea
          id="vetBio"
          rows={4}
          value={props.bio}
          onChange={(event) => props.onBioChange(event.target.value)}
          placeholder="Conte a especialidade, horários e como tutores e anfitriões podem pedir ajuda."
        />
        <RegistrationFieldError message={props.errors.bio} />
      </div>
      <label className="flex items-start gap-3 text-sm text-[#35124A]">
        <Checkbox
          checked={props.offersEmergency}
          onCheckedChange={(value) => props.onOffersEmergencyChange(value === true)}
        />
        <span>Posso ser acionado em emergência.</span>
      </label>
      <label className="flex items-start gap-3 text-sm text-[#35124A]">
        <Checkbox
          checked={props.offers24h}
          onCheckedChange={(value) => props.onOffers24hChange(value === true)}
        />
        <span>Atendo 24 horas.</span>
      </label>
      <label className="flex items-start gap-3 text-sm text-[#35124A]">
        <Checkbox
          checked={props.homeVisits}
          onCheckedChange={(value) => props.onHomeVisitsChange(value === true)}
        />
        <span>Faço atendimento em domicílio ou no local da hospedagem.</span>
      </label>
    </div>
  )
}
