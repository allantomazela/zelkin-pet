import { useParams, Link, useNavigate } from 'react-router-dom'
import { AlertCircle, CheckCircle2, ChevronLeft, Heart, Pencil, Phone, ShieldCheck } from 'lucide-react'
import { PageMeta } from '@/components/seo/PageMeta'
import { PetVaccineCardPanel } from '@/components/pets/PetVaccineCardPanel'
import { Button } from '@/components/ui/button'
import { useData } from '@/context/DataContext'
import { formatPetAge } from '@/lib/petAge'
import { PAGE_META } from '@/lib/pageMeta'
import { getPetSpeciesLabel } from '@/lib/petSpecies'

export default function PetDetails() {
  const { id } = useParams<{ id: string }>()
  const { pets, currentUser } = useData()
  const navigate = useNavigate()
  const pet = pets.find((item) => item.id === id)

  if (!pet) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <h2 className="mb-2 text-xl font-bold text-gray-900">Pet não encontrado</h2>
        <p className="mb-6 text-sm text-gray-500">Este pet não existe ou foi excluído.</p>
        <Link to="/pets">
          <Button className="bg-[#FF6F59] text-[#35124A]">Voltar para Meus Pets</Button>
        </Link>
      </div>
    )
  }

  const isOwner = pet.ownerId === currentUser.id
  const ageLabel = formatPetAge(pet.birthDate, pet.age)

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <PageMeta title={`${pet.name} — Zelkin Pet`} description={PAGE_META.petDetails.description} />
      <div className="mb-6 flex items-center justify-between gap-3">
        <button
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#35124A] hover:underline"
        >
          <ChevronLeft className="h-4 w-4" />
          Voltar
        </button>
        {isOwner ? (
          <Link to={`/pets/${pet.id}/editar`}>
            <Button variant="outline" className="rounded-xl text-xs font-bold">
              <Pencil className="mr-1.5 h-3.5 w-3.5" />
              Editar ficha
            </Button>
          </Link>
        ) : null}
      </div>

      <div className="card-shadow overflow-hidden rounded-3xl border border-gray-100 bg-white">
        <div className="relative aspect-[16/9] bg-gray-100 sm:aspect-[21/9]">
          <img src={pet.photo} alt={pet.name} className="h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
          <div className="absolute bottom-6 left-6 text-white">
            <div className="mb-1 flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-white/20 px-2.5 py-0.5 text-xs font-bold uppercase tracking-wider backdrop-blur-md">
                {getPetSpeciesLabel(pet.species)}
              </span>
              <span className="rounded-full bg-white/20 px-2.5 py-0.5 text-xs font-bold backdrop-blur-md">
                Porte {pet.size}
              </span>
            </div>
            <h1 className="text-3xl font-extrabold">{pet.name}</h1>
            <p className="text-xs text-white/90">
              {pet.breed} • {ageLabel} • {pet.gender}
            </p>
          </div>
        </div>

        <div className="space-y-8 p-6 sm:p-8">
          <div className="grid grid-cols-2 gap-3 text-center sm:grid-cols-4">
            <Fact label="Castrado" value={pet.isNeutered ? 'Sim' : 'Não'} />
            <Fact
              label="Vacinação"
              value={pet.isVaccinated ? 'Em dia' : 'Pendente'}
              tone={pet.isVaccinated ? 'ok' : 'alert'}
            />
            <Fact label="Energia" value={pet.energyLevel} />
            <Fact
              label="Avaliação"
              value={pet.reviewsCount ? `⭐ ${pet.rating?.toFixed(1)}` : 'Sem avaliações'}
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <Fact label="Idade" value={ageLabel} />
            <Fact label="Peso" value={pet.weightKg ? `${pet.weightKg} kg` : 'Não informado'} />
            <Fact label="Cor" value={pet.color?.trim() || 'Não informada'} />
          </div>
          {pet.microchip?.trim() ? (
            <p className="text-xs text-[#66547A]">
              Microchip: <strong className="text-[#35124A]">{pet.microchip}</strong>
            </p>
          ) : null}

          <div>
            <h3 className="mb-3 flex items-center gap-2 text-base font-bold text-gray-900">
              <ShieldCheck className="h-5 w-5 text-[#FF6F59]" />
              Ficha médica e vacinação
            </h3>
            <div className="space-y-3">
              <div className="rounded-2xl border border-gray-100 bg-[#FAF5FC] p-4 text-xs text-gray-700">
                <p>
                  <span className="font-semibold text-gray-500">Clínica habitual: </span>
                  <strong className="text-gray-900">{pet.vetClinic}</strong>
                </p>
                <p
                  className={`mt-2 flex items-center gap-1 font-bold ${
                    pet.isVaccinated ? 'text-[#1B7449]' : 'text-[#B3261E]'
                  }`}
                >
                  {pet.isVaccinated ? (
                    <>
                      <CheckCircle2 className="h-4 w-4" /> Vacinas em dia
                    </>
                  ) : (
                    <>
                      <AlertCircle className="h-4 w-4" /> Vacinas pendentes
                    </>
                  )}
                </p>
              </div>
              <PetVaccineCardPanel pet={pet} />
              {pet.specialNeeds ? (
                <div>
                  <span className="mb-0.5 block font-bold text-amber-800">
                    Instruções especiais / medicamentos:
                  </span>
                  <p className="rounded-xl border border-amber-200 bg-amber-50 p-2.5 text-amber-900">
                    {pet.specialNeeds}
                  </p>
                </div>
              ) : null}
            </div>
          </div>

          <div>
            <h3 className="mb-3 flex items-center gap-2 text-base font-bold text-gray-900">
              <Heart className="h-5 w-5 text-[#FF6F59]" />
              Comportamento e convivência
            </h3>
            <div className="mb-3 flex flex-wrap gap-2">
              {pet.behaviorTags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full bg-[#EBDDFA] px-3 py-1 text-xs font-semibold text-[#35124A]"
                >
                  {tag}
                </span>
              ))}
            </div>
            {pet.fearsAndTriggers ? (
              <p className="rounded-xl border border-gray-200/60 bg-gray-50 p-3 text-xs text-gray-600">
                <strong>Gatilhos ou medos informados:</strong> {pet.fearsAndTriggers}
              </p>
            ) : null}
          </div>

          <div>
            <h3 className="mb-3 flex items-center gap-2 text-base font-bold text-gray-900">
              <Phone className="h-5 w-5 text-[#FF6F59]" />
              Contato de emergência
            </h3>
            <div className="flex items-center justify-between rounded-2xl border border-gray-100 bg-[#FAF5FC] p-4">
              <div>
                <p className="text-sm font-bold text-gray-900">{pet.emergencyContact.name}</p>
                <p className="text-xs text-gray-500">{pet.emergencyContact.relationship}</p>
              </div>
              <a
                href={`tel:${pet.emergencyContact.phone}`}
                className="rounded-xl border border-[#E3D6EC] bg-white px-3 py-2 text-xs font-bold text-[#35124A] shadow-sm transition-colors hover:bg-[#EBDDFA]"
              >
                {pet.emergencyContact.phone}
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function Fact({
  label,
  value,
  tone,
}: {
  label: string
  value: string
  tone?: 'ok' | 'alert'
}) {
  return (
    <div className="rounded-2xl border border-gray-100 bg-[#FAF5FC] p-3">
      <p className="text-[11px] font-semibold uppercase text-gray-400">{label}</p>
      <p
        className={`mt-1 text-sm font-bold ${
          tone === 'alert' ? 'text-red-600' : tone === 'ok' ? 'text-[#35124A]' : 'text-gray-800'
        }`}
      >
        {value}
      </p>
    </div>
  )
}
