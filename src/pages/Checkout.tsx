import { useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { ChevronLeft } from 'lucide-react'
import { useData } from '@/context/DataContext'
import { useToast } from '@/hooks/use-toast'
import { defaultCheckInIso, defaultCheckOutIso, nightsBetween } from '@/lib/dates'
import { calculatePriceBreakdown } from '@/lib/pricing'
import { findListingById } from '@/services/listings'
import { CheckoutHealthNotes, CheckoutPolicy } from '@/components/checkout/CheckoutPolicy'
import { CheckoutPaymentForm } from '@/components/checkout/CheckoutPaymentForm'
import { CheckoutPetSelector } from '@/components/checkout/CheckoutPetSelector'
import { CheckoutSummary } from '@/components/checkout/CheckoutSummary'
import { validateCheckout } from '@/components/checkout/checkoutValidation'

export default function Checkout() {
  const { id } = useParams<{ id: string }>()
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const { listings, pets, currentUser, createBooking } = useData()
  const { toast } = useToast()

  const listing = findListingById(listings, id)
  const checkIn = searchParams.get('checkIn') || defaultCheckInIso()
  const checkOut = searchParams.get('checkOut') || defaultCheckOutIso()
  const petsCountParam = parseInt(searchParams.get('petsCount') || '1', 10)
  const nightsParam = parseInt(
    searchParams.get('nights') || String(nightsBetween(checkIn, checkOut)),
    10,
  )

  const userPets = pets.filter((pet) => pet.ownerId === currentUser.id)
  const [selectedPetIds, setSelectedPetIds] = useState<string[]>(
    userPets[0]?.id ? [userPets[0].id] : [],
  )
  const [healthInstructions, setHealthInstructions] = useState('')
  const [acceptedPolicy, setAcceptedPolicy] = useState(false)
  const [cardNumber, setCardNumber] = useState('')
  const [cardHolder, setCardHolder] = useState('')
  const [cardExpiry, setCardExpiry] = useState('')
  const [cardCvv, setCardCvv] = useState('')
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [isSubmitting, setIsSubmitting] = useState(false)

  if (!listing) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center">
        <h1 className="text-2xl text-[#35124A] mb-2">Checkout indisponível</h1>
        <p className="text-sm text-[#66547A] mb-6">O anúncio desta reserva não foi encontrado.</p>
        <Link to="/" className="text-sm font-bold text-[#5E2B7E] hover:underline">
          Voltar para Explorar
        </Link>
      </div>
    )
  }

  const price = calculatePriceBreakdown({
    pricePerNight: listing.pricePerNight,
    nights: nightsParam,
    petsCount: petsCountParam,
    cleaningFee: listing.cleaningFee,
    serviceFeePercent: listing.serviceFeePercent,
    securityDeposit: listing.securityDeposit,
  })
  const selectedPets = userPets.filter((pet) => selectedPetIds.includes(pet.id))

  const handleConfirmReservation = async () => {
    const nextErrors = validateCheckout({
      selectedPetIds,
      selectedPets,
      petsCountParam,
      acceptedPolicy,
      cardNumber,
      cardHolder,
      cardExpiry,
      cardCvv,
    })
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    setIsSubmitting(true)
    try {
      const initialStatus = listing.isInstantBook ? 'confirmed' : 'pending'
      await createBooking({
        listingId: listing.id,
        tutorId: currentUser.id,
        petId: selectedPetIds[0],
        petIds: selectedPetIds,
        checkIn,
        checkOut,
        nights: nightsParam,
        petsCount: petsCountParam,
        pricePerNight: listing.pricePerNight,
        baseTotal: price.baseTotal,
        petExtraFee: price.petExtraFee,
        cleaningFee: listing.cleaningFee,
        serviceFee: price.serviceFee,
        securityDeposit: listing.securityDeposit,
        totalAmount: price.stayTotal,
        status: initialStatus,
        cancellationPolicy: listing.cancellationPolicy,
        healthInstructions: healthInstructions.trim() || undefined,
      })
      toast({
        title: listing.isInstantBook ? '🎉 Reserva Confirmada!' : 'Solicitação enviada ao anfitrião!',
        description: listing.isInstantBook
          ? 'Sua estadia foi confirmada com sucesso! Você já pode conversar com o host.'
          : 'O anfitrião tem até 24h para responder à solicitação.',
      })
      navigate('/reservations')
    } catch (error) {
      toast({
        title: 'Não foi possível reservar',
        description: error instanceof Error ? error.message : 'Tente novamente.',
        variant: 'destructive',
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="max-w-[1200px] mx-auto px-4 py-8">
      <div className="mb-6">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#35124A] hover:underline"
        >
          <ChevronLeft className="w-4 h-4" />
          Voltar para a acomodação
        </button>
      </div>

      <h1 className="text-2xl sm:text-3xl font-extrabold text-[#35124A] tracking-tight mb-8">
        Confirmar hospedagem
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-7 space-y-8">
          <CheckoutPetSelector
            petsCountParam={petsCountParam}
            userPets={userPets}
            selectedPetIds={selectedPetIds}
            error={errors.pet}
            onChange={(petIds) => {
              setSelectedPetIds(petIds)
              if (errors.pet) setErrors({ ...errors, pet: '' })
            }}
          />
          <CheckoutHealthNotes value={healthInstructions} onChange={setHealthInstructions} />
          <CheckoutPolicy
            listing={listing}
            checkIn={checkIn}
            accepted={acceptedPolicy}
            error={errors.policy}
            onChange={(accepted) => {
              setAcceptedPolicy(accepted)
              if (errors.policy) setErrors({ ...errors, policy: '' })
            }}
          />
          <CheckoutPaymentForm
            cardNumber={cardNumber}
            cardHolder={cardHolder}
            cardExpiry={cardExpiry}
            cardCvv={cardCvv}
            errors={errors}
            isSubmitting={isSubmitting}
            onCardNumberChange={setCardNumber}
            onCardHolderChange={setCardHolder}
            onCardExpiryChange={setCardExpiry}
            onCardCvvChange={setCardCvv}
            onConfirm={handleConfirmReservation}
          />
        </div>

        <CheckoutSummary
          listing={listing}
          checkIn={checkIn}
          checkOut={checkOut}
          nights={nightsParam}
          petsCount={petsCountParam}
          selectedPets={selectedPets}
          baseCost={price.baseTotal}
          petExtraFee={price.petExtraFee}
          serviceFee={price.serviceFee}
          stayTotal={price.stayTotal}
        />
      </div>
    </div>
  )
}
