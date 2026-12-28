import type {
  Booking,
  ChatMessage,
  DailyLogEntry,
  DoubleBlindReview,
  Listing,
  Pet,
  PetSize,
  PetSpecies,
  User,
} from '@/types'
import { normalizeAcceptedSpecies } from '@/lib/petSpecies'

export interface ProfileRow {
  id: string
  full_name: string
  email: string
  avatar_url: string
  bio: string
  phone: string
  can_host: boolean
  is_admin: boolean
  is_host_verified: boolean
  is_super_host: boolean
  tutor_registration_status?: User['tutorRegistrationStatus']
  host_registration_status?: User['hostRegistrationStatus']
  vet_registration_status?: User['vetRegistrationStatus']
  walker_registration_status?: User['walkerRegistrationStatus']
  rating: number | null
  reviews_count: number
  created_at: string
}

export interface PetVaccinationRow {
  id: string
  vaccine_name: string
  applied_on: string
  next_due_on: string | null
  batch_code: string
  veterinarian_name: string
}

export interface PetRow {
  id: string
  owner_id: string
  name: string
  species: Pet['species']
  breed: string
  size: Pet['size']
  age: string
  birth_date?: string | null
  weight_kg?: number | string | null
  color?: string | null
  microchip?: string | null
  gender: Pet['gender']
  is_neutered: boolean
  is_vaccinated: boolean
  vaccine_card_url: string | null
  health_declared_at?: string | null
  health_declaration_version?: string | null
  pet_vaccinations?: PetVaccinationRow[] | null
  vet_clinic: string
  behavior_tags: string[]
  energy_level: Pet['energyLevel']
  special_needs: string | null
  fears_and_triggers: string | null
  emergency_contact_name: string
  emergency_contact_phone: string
  emergency_contact_relationship: string
  photo_url: string
  rating: number | null
  reviews_count: number
}

export interface ListingRow {
  id: string
  host_id: string
  title: string
  description: string
  space_type: Listing['spaceType']
  city: string
  state: string
  neighborhood: string
  street: string | null
  price_per_night: number
  cleaning_fee: number
  service_fee_percent: number
  security_deposit: number
  photos: string[]
  amenities: string[]
  max_pets: number
  allowed_sizes: PetSize[]
  accepted_species?: PetSpecies[] | string[] | null
  accepts_females_in_heat: boolean
  accepts_non_neutered: boolean
  accepts_puppies: boolean
  fence_height_meters: number
  has_window_nets: boolean
  no_toxic_plants: boolean
  cancellation_policy: Listing['cancellationPolicy']
  rating: number
  reviews_count: number
  is_instant_book: boolean
  status: Listing['status']
  features: string[]
}

export interface BookingRow {
  id: string
  listing_id: string
  tutor_id: string
  check_in: string
  check_out: string
  nights: number
  pets_count: number
  price_per_night: number
  base_total: number
  pet_extra_fee: number
  cleaning_fee: number
  service_fee: number
  security_deposit: number
  total_amount: number
  status: Booking['status']
  cancellation_policy: Booking['cancellationPolicy']
  health_instructions: string | null
  rejection_reason: string | null
  check_in_completed: boolean
  check_in_photo_url: string | null
  check_in_notes: string | null
  check_in_completed_at: string | null
  check_out_completed: boolean
  deposit_released: boolean
  check_out_notes: string | null
  check_out_completed_at: string | null
  created_at: string
}

export function mapProfile(row: ProfileRow): User {
  return {
    id: row.id,
    name: row.full_name || row.email,
    email: row.email,
    avatar: row.avatar_url || '/brand/logo/simbolo-colorido.svg',
    role: row.can_host ? 'host' : row.is_admin ? 'admin' : 'tutor',
    bio: row.bio,
    phone: row.phone,
    isHostVerified: row.is_host_verified,
    isSuperHost: row.is_super_host,
    canHost: row.can_host,
    isAdmin: row.is_admin,
    tutorRegistrationStatus: row.tutor_registration_status ?? 'incomplete',
    hostRegistrationStatus: row.host_registration_status ?? 'not_started',
    vetRegistrationStatus: row.vet_registration_status ?? 'not_started',
    walkerRegistrationStatus: row.walker_registration_status ?? 'not_started',
    rating: row.rating ?? undefined,
    reviewsCount: row.reviews_count,
    joinedDate: new Date(row.created_at).toLocaleDateString('pt-BR', {
      month: 'long',
      year: 'numeric',
    }),
  }
}

export function mapPet(row: PetRow): Pet {
  return {
    id: row.id,
    ownerId: row.owner_id,
    name: row.name,
    species: row.species,
    breed: row.breed,
    size: row.size,
    age: row.age,
    birthDate: row.birth_date ?? undefined,
    weightKg: row.weight_kg == null ? undefined : Number(row.weight_kg),
    color: row.color ?? '',
    microchip: row.microchip ?? '',
    gender: row.gender,
    isNeutered: row.is_neutered,
    isVaccinated: row.is_vaccinated,
    vaccineCardUrl: row.vaccine_card_url ?? undefined,
    vaccinations: (row.pet_vaccinations ?? []).map((item) => ({
      id: item.id,
      vaccineName: item.vaccine_name,
      appliedOn: item.applied_on,
      nextDueOn: item.next_due_on ?? undefined,
      batchCode: item.batch_code,
      veterinarianName: item.veterinarian_name,
    })),
    healthDeclaredAt: row.health_declared_at ?? undefined,
    healthDeclarationVersion: row.health_declaration_version ?? undefined,
    vetClinic: row.vet_clinic,
    behaviorTags: row.behavior_tags ?? [],
    energyLevel: row.energy_level,
    specialNeeds: row.special_needs ?? undefined,
    fearsAndTriggers: row.fears_and_triggers ?? undefined,
    emergencyContact: {
      name: row.emergency_contact_name,
      phone: row.emergency_contact_phone,
      relationship: row.emergency_contact_relationship,
    },
    photo: row.photo_url,
    rating: row.rating ?? undefined,
    reviewsCount: row.reviews_count,
  }
}

export function mapListing(row: ListingRow, blockedDates: string[]): Listing {
  return {
    id: row.id,
    hostId: row.host_id,
    title: row.title,
    description: row.description,
    spaceType: row.space_type,
    address: {
      city: row.city,
      state: row.state,
      neighborhood: row.neighborhood,
      street: row.street ?? undefined,
    },
    pricePerNight: Number(row.price_per_night),
    cleaningFee: Number(row.cleaning_fee),
    serviceFeePercent: Number(row.service_fee_percent),
    securityDeposit: Number(row.security_deposit),
    photos: row.photos ?? [],
    amenities: row.amenities ?? [],
    rules: {
      maxPets: row.max_pets,
      allowedSizes: row.allowed_sizes ?? [],
      acceptedSpecies: normalizeAcceptedSpecies(row.accepted_species),
      acceptsFemalesInHeat: row.accepts_females_in_heat,
      acceptsNonNeutered: row.accepts_non_neutered,
      acceptsPuppies: row.accepts_puppies,
      fenceHeightMeters: Number(row.fence_height_meters),
      hasWindowNets: row.has_window_nets,
      noToxicPlants: row.no_toxic_plants,
    },
    cancellationPolicy: row.cancellation_policy,
    rating: Number(row.rating),
    reviewsCount: row.reviews_count,
    isInstantBook: row.is_instant_book,
    status: row.status,
    features: row.features ?? [],
    calendarBlockedDates: blockedDates,
  }
}

export function mapBooking(row: BookingRow, petIds: string[]): Booking {
  return {
    id: row.id,
    listingId: row.listing_id,
    tutorId: row.tutor_id,
    petId: petIds[0] ?? '',
    petIds,
    checkIn: row.check_in,
    checkOut: row.check_out,
    nights: row.nights,
    petsCount: row.pets_count,
    pricePerNight: Number(row.price_per_night),
    baseTotal: Number(row.base_total),
    petExtraFee: Number(row.pet_extra_fee),
    cleaningFee: Number(row.cleaning_fee),
    serviceFee: Number(row.service_fee),
    securityDeposit: Number(row.security_deposit),
    totalAmount: Number(row.total_amount),
    status: row.status,
    cancellationPolicy: row.cancellation_policy,
    healthInstructions: row.health_instructions ?? undefined,
    rejectionReason: row.rejection_reason ?? undefined,
    createdAt: row.created_at.slice(0, 10),
    checkInInspection: row.check_in_completed
      ? {
          completed: true,
          photo: row.check_in_photo_url ?? undefined,
          notes: row.check_in_notes ?? undefined,
          completedAt: row.check_in_completed_at ?? undefined,
        }
      : undefined,
    checkOutInspection: row.check_out_completed
      ? {
          completed: true,
          depositReleased: row.deposit_released,
          notes: row.check_out_notes ?? undefined,
          completedAt: row.check_out_completed_at ?? undefined,
        }
      : undefined,
  }
}

export function mapDailyLog(row: {
  id: string
  booking_id: string
  created_at: string
  log_date: string
  photo_url: string
  notes: string
  mood: DailyLogEntry['mood']
  feeding: string
  medication: string | null
  walks: string | null
}): DailyLogEntry {
  return {
    id: row.id,
    bookingId: row.booking_id,
    timestamp: new Date(row.created_at).toLocaleString('pt-BR'),
    date: row.log_date,
    photo: row.photo_url,
    notes: row.notes,
    mood: row.mood,
    feeding: row.feeding,
    medication: row.medication ?? undefined,
    walks: row.walks ?? undefined,
  }
}

export function mapMessage(
  row: {
    id: string
    booking_id: string
    sender_id: string
    body: string
    daily_log_id: string | null
    created_at: string
  },
  sender: User | undefined,
  log?: DailyLogEntry,
): ChatMessage {
  return {
    id: row.id,
    bookingId: row.booking_id,
    senderId: row.sender_id,
    senderName: sender?.name ?? 'Usuário',
    senderRole: sender?.role === 'host' ? 'host' : 'tutor',
    text: row.body,
    timestamp: new Date(row.created_at).toLocaleString('pt-BR'),
    isLogEntry: Boolean(row.daily_log_id),
    logData: log,
  }
}

export function mapReview(row: {
  id: string
  booking_id: string
  listing_id: string
  tutor_id: string
  host_id: string
  tutor_care: number | null
  tutor_cleanliness: number | null
  tutor_communication: number | null
  tutor_safety: number | null
  tutor_average: number | null
  tutor_comment: string | null
  tutor_submitted_at: string | null
  host_pet_behavior: number | null
  host_medical_accuracy: number | null
  host_punctuality: number | null
  host_average: number | null
  host_comment: string | null
  host_submitted_at: string | null
  is_revealed: boolean
  revealed_at: string | null
}): DoubleBlindReview {
  return {
    id: row.id,
    bookingId: row.booking_id,
    listingId: row.listing_id,
    tutorId: row.tutor_id,
    hostId: row.host_id,
    tutorReview:
      row.tutor_submitted_at && row.tutor_care
        ? {
            ratings: {
              care: row.tutor_care,
              cleanliness: row.tutor_cleanliness ?? 0,
              communication: row.tutor_communication ?? 0,
              safety: row.tutor_safety ?? 0,
            },
            average: Number(row.tutor_average ?? 0),
            comment: row.tutor_comment ?? '',
            submittedAt: new Date(row.tutor_submitted_at).toLocaleDateString('pt-BR'),
          }
        : undefined,
    hostReview:
      row.host_submitted_at && row.host_pet_behavior
        ? {
            ratings: {
              petBehavior: row.host_pet_behavior,
              medicalAccuracy: row.host_medical_accuracy ?? 0,
              punctuality: row.host_punctuality ?? 0,
            },
            average: Number(row.host_average ?? 0),
            comment: row.host_comment ?? '',
            submittedAt: new Date(row.host_submitted_at).toLocaleDateString('pt-BR'),
          }
        : undefined,
    isRevealed: row.is_revealed,
    revealedAt: row.revealed_at
      ? new Date(row.revealed_at).toLocaleDateString('pt-BR')
      : undefined,
  }
}
