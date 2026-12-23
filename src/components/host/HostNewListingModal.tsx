import { useState } from 'react'
import type { FormEvent } from 'react'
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useToast } from '@/hooks/use-toast'
import { uploadPublicMedia } from '@/services/storage'
import { isKnownCity } from '@/lib/brazilLocations'
import { HostListingAddressFields } from '@/components/host/HostListingAddressFields'
import { HostAcceptedSpeciesFields } from '@/components/host/HostAcceptedSpeciesFields'
import { ALL_PET_SPECIES } from '@/lib/petSpecies'
import { FREE_LISTING_SUMMARY, PLATFORM_COMMISSION_PERCENT } from '@/lib/platformFee'
import type { Listing, PetSpecies, SpaceType } from '@/types'

type NewListingPayload = Omit<
  Listing,
  'id' | 'hostId' | 'rating' | 'reviewsCount' | 'calendarBlockedDates'
>

interface HostNewListingModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  hostId: string
  onCreate: (listing: NewListingPayload) => void
}

export function HostNewListingModal({
  open,
  onOpenChange,
  hostId,
  onCreate,
}: HostNewListingModalProps) {
  const { toast } = useToast()
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [spaceType, setSpaceType] = useState<SpaceType>('Hospedagem domiciliar')
  const [city, setCity] = useState('')
  const [state, setState] = useState('')
  const [neighborhood, setNeighborhood] = useState('')
  const [price, setPrice] = useState('')
  const [cleaning, setCleaning] = useState('')
  const [photoFile, setPhotoFile] = useState<File | null>(null)
  const [acceptedSpecies, setAcceptedSpecies] = useState<PetSpecies[]>([...ALL_PET_SPECIES])
  const [isSaving, setIsSaving] = useState(false)

  const resetForm = () => {
    setTitle('')
    setDescription('')
    setCity('')
    setState('')
    setNeighborhood('')
    setPrice('')
    setCleaning('')
    setAcceptedSpecies([...ALL_PET_SPECIES])
  }

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    if (!title.trim() || !city.trim() || !state.trim() || !neighborhood.trim()) {
      toast({ title: 'Preencha título, cidade, estado e bairro', variant: 'destructive' })
      return
    }

    if (!isKnownCity(city, state)) {
      toast({ title: 'Escolha uma cidade válida para o estado selecionado', variant: 'destructive' })
      return
    }

    if (!(Number(price) > 0)) {
      toast({ title: 'Informe o valor da diária', variant: 'destructive' })
      return
    }

    if (acceptedSpecies.length === 0) {
      toast({ title: 'Escolha ao menos um tipo de pet aceito', variant: 'destructive' })
      return
    }

    setIsSaving(true)
    try {
      const photoUrl = photoFile
        ? await uploadPublicMedia('listing-photos', hostId, photoFile)
        : '/brand/logo/simbolo-colorido.svg'

      onCreate({
        title,
        description: description.trim(),
        spaceType,
        address: {
          city: city.trim(),
          state: state.trim().toUpperCase(),
          neighborhood: neighborhood.trim(),
        },
        pricePerNight: Number(price) || 0,
        cleaningFee: Number(cleaning) || 0,
        serviceFeePercent: PLATFORM_COMMISSION_PERCENT,
        securityDeposit: 0,
        photos: [photoUrl],
        amenities: [],
        rules: {
          maxPets: 1,
          allowedSizes: ['Pequeno', 'Médio', 'Grande'],
          acceptedSpecies,
          acceptsFemalesInHeat: false,
          acceptsNonNeutered: false,
          acceptsPuppies: false,
          fenceHeightMeters: 0,
          hasWindowNets: false,
          noToxicPlants: false,
        },
        cancellationPolicy: 'Flexível',
        isInstantBook: false,
        status: 'active',
        features: [],
      })

      onOpenChange(false)
      resetForm()
      setPhotoFile(null)
    } catch (error) {
      toast({
        title: 'Não foi possível enviar a foto',
        description: error instanceof Error ? error.message : 'Tente novamente.',
        variant: 'destructive',
      })
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl rounded-3xl bg-white p-6 sm:p-8 max-h-[90dvh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-xl font-extrabold text-gray-900">
            Cadastrar Nova Acomodação Pet
          </DialogTitle>
          <DialogDescription className="text-xs text-gray-500">
            {FREE_LISTING_SUMMARY} Defina o tipo de espaço, endereço, diária e comodidades.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-5 pt-3">
          <div>
            <Label className="text-xs font-bold text-gray-700 block mb-1">Título do Anúncio *</Label>
            <Input
              placeholder="Ex: Casa com Gramado e Piscina Pet em Pinheiros"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              className="rounded-xl"
              required
            />
          </div>

          <div>
            <Label className="text-xs font-bold text-gray-700 block mb-1">Tipo de Espaço *</Label>
            <Select value={spaceType} onValueChange={(value) => setSpaceType(value as SpaceType)}>
              <SelectTrigger className="rounded-xl">
                <SelectValue placeholder="Selecione o tipo" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Hospedagem domiciliar">Hospedagem domiciliar</SelectItem>
                <SelectItem value="Daycare (creche diurna)">Daycare (creche diurna)</SelectItem>
                <SelectItem value="Casa inteira pet-friendly">Casa inteira pet-friendly</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <HostAcceptedSpeciesFields
            acceptedSpecies={acceptedSpecies}
            onChange={setAcceptedSpecies}
          />

          <HostListingAddressFields
            city={city}
            state={state}
            neighborhood={neighborhood}
            onCityChange={setCity}
            onStateChange={setState}
            onNeighborhoodChange={setNeighborhood}
          />

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <Label className="text-xs font-bold text-gray-700 block mb-1">Preço Diária (R$) *</Label>
              <Input
                type="number"
                value={price}
                onChange={(event) => setPrice(event.target.value)}
                className="rounded-xl"
                required
              />
            </div>
            <div>
              <Label className="text-xs font-bold text-gray-700 block mb-1">Taxa Limpeza (R$)</Label>
              <Input
                type="number"
                value={cleaning}
                onChange={(event) => setCleaning(event.target.value)}
                className="rounded-xl"
              />
            </div>
          </div>

          <div>
            <Label htmlFor="listing-photo" className="text-xs font-bold text-gray-700 block mb-1">
              Foto do espaço (opcional)
            </Label>
            <Input
              id="listing-photo"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={(event) => setPhotoFile(event.target.files?.[0] ?? null)}
              className="rounded-xl"
            />
          </div>

          <div>
            <Label className="text-xs font-bold text-gray-700 block mb-1">
              Descrição Detalhada do Espaço
            </Label>
            <Textarea
              rows={3}
              placeholder="Conte sobre sua experiência, tamanho do quintal, rotina de carinho..."
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              className="rounded-xl text-xs"
            />
          </div>

          <div className="pt-4 border-t border-gray-100 flex items-center justify-end gap-3">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} className="rounded-xl">
              Cancelar
            </Button>
            <Button
              type="submit"
              disabled={isSaving}
              className="bg-[#FF6F59] hover:bg-[#F75A42] text-[#35124A] font-bold rounded-xl px-6"
            >
              {isSaving ? 'Publicando...' : 'Publicar Anúncio'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
