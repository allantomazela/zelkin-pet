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
import type { Listing, SpaceType } from '@/types'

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
  const [city, setCity] = useState('São Paulo')
  const [neighborhood, setNeighborhood] = useState('')
  const [price, setPrice] = useState('130')
  const [cleaning, setCleaning] = useState('40')
  const [photoFile, setPhotoFile] = useState<File | null>(null)
  const [isSaving, setIsSaving] = useState(false)

  const resetForm = () => {
    setTitle('')
    setDescription('')
  }

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    if (!title.trim()) {
      toast({ title: 'Título é obrigatório', variant: 'destructive' })
      return
    }

    setIsSaving(true)
    try {
      const photoUrl = photoFile
        ? await uploadPublicMedia('listing-photos', hostId, photoFile)
        : '/brand/logo/simbolo-colorido.svg'

      onCreate({
        title,
        description: description || 'Espaço acolhedor e seguro para hospedar seu pet com muito amor.',
        spaceType,
        address: {
          city,
          state: 'SP',
          neighborhood: neighborhood || 'Centro',
          street: 'Rua Zelkin Pet, 100',
        },
        pricePerNight: Number(price) || 120,
        cleaningFee: Number(cleaning) || 40,
        serviceFeePercent: 12,
        securityDeposit: 150,
        photos: [photoUrl],
        amenities: [
          'quintal fechado',
          'tela de proteção',
          'ar-condicionado',
          'câmeras 24h',
          'sem plantas tóxicas',
        ],
        rules: {
          maxPets: 3,
          allowedSizes: ['Pequeno', 'Médio', 'Grande'],
          acceptsFemalesInHeat: false,
          acceptsNonNeutered: true,
          acceptsPuppies: true,
          fenceHeightMeters: 2.0,
          hasWindowNets: true,
          noToxicPlants: true,
        },
        cancellationPolicy: 'Flexível',
        isInstantBook: true,
        status: 'active',
        features: ['Com Quintal Gramado', 'Telas de Proteção', 'Câmeras 24h'],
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
      <DialogContent className="max-w-2xl rounded-3xl p-6 sm:p-8 bg-white max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-xl font-extrabold text-gray-900">
            Cadastrar Nova Acomodação Pet
          </DialogTitle>
          <DialogDescription className="text-xs text-gray-500">
            Defina o tipo de espaço, endereço, diária e comodidades do seu anúncio.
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

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
            <div>
              <Label className="text-xs font-bold text-gray-700 block mb-1">Cidade *</Label>
              <Input
                placeholder="Ex: São Paulo"
                value={city}
                onChange={(event) => setCity(event.target.value)}
                className="rounded-xl"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <Label className="text-xs font-bold text-gray-700 block mb-1">Bairro *</Label>
              <Input
                placeholder="Ex: Moema"
                value={neighborhood}
                onChange={(event) => setNeighborhood(event.target.value)}
                className="rounded-xl"
                required
              />
            </div>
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
