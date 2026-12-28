import { Link } from 'react-router-dom'
import {
  Plus,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Eye,
  PawPrint,
  Trash2,
  Pencil,
} from 'lucide-react'
import { PageMeta } from '@/components/seo/PageMeta'
import { PetSpeciesIcon } from '@/components/pets/PetSpeciesIcon'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { useData } from '@/context/DataContext'
import { formatPetAge } from '@/lib/petAge'
import { PAGE_META } from '@/lib/pageMeta'
import { getPetSpeciesLabel } from '@/lib/petSpecies'

export default function PetsList() {
  const { pets, currentUser, deletePet } = useData()
  const myPets = pets.filter((pet) => pet.ownerId === currentUser.id)

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-10">
      <PageMeta title={PAGE_META.pets.title} description={PAGE_META.pets.description} />
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-1 flex items-center gap-2">
            <span className="rounded-full bg-[#EBDDFA] px-2.5 py-0.5 text-xs font-bold uppercase tracking-wider text-[#35124A]">
              Perfil obrigatório para reservas
            </span>
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight text-[#35124A]">Meus Pets</h1>
          <p className="mt-1 text-sm text-gray-500">
            Cadastre idade, ficha médica e a carteirinha de vacinação de cada pet.
          </p>
        </div>

        <Link to="/pets/novo" className="w-full sm:w-auto">
          <Button className="btn-hover-effect flex w-full items-center justify-center gap-2 rounded-2xl bg-[#FF6F59] px-5 py-6 font-bold text-[#35124A] shadow-md shadow-[#FF6F59]/20 hover:bg-[#F75A42] sm:w-auto">
            <Plus className="h-5 w-5" />
            Cadastrar Novo Pet
          </Button>
        </Link>
      </div>

      <div className="mb-8 flex items-start gap-3 rounded-2xl border border-[#E3D6EC] bg-[#EBDDFA] p-4">
        <ShieldCheck className="mt-0.5 h-5 w-5 flex-shrink-0 text-[#35124A]" />
        <div className="text-xs text-[#35124A] sm:text-sm">
          <strong>Dica Zelkin Pet:</strong> preencha a carteirinha virtual ou envie a foto da
          carteirinha física. O tutor se responsabiliza pelos dados informados.
        </div>
      </div>

      {myPets.length === 0 ? (
        <div className="card-shadow mx-auto max-w-md rounded-3xl border border-gray-100 bg-white p-12 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-[#EBDDFA] text-[#35124A]">
            <PawPrint className="h-8 w-8" />
          </div>
          <h3 className="mb-1 text-lg font-bold text-gray-900">Você ainda não tem pets cadastrados</h3>
          <p className="mb-6 text-xs text-gray-500">
            Cadastre seu pet, seja cão, gato, ave, réptil ou outro animal, para reservar hospedagens
            com segurança.
          </p>
          <Link to="/pets/novo">
            <Button className="rounded-xl bg-[#FF6F59] font-bold text-[#35124A] hover:bg-[#F75A42]">
              Cadastrar Agora
            </Button>
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {myPets.map((pet) => (
            <div
              key={pet.id}
              className="card-shadow card-hover-effect flex flex-col justify-between overflow-hidden rounded-2xl border border-gray-100 bg-white"
            >
              <div>
                <div className="relative aspect-[16/10] overflow-hidden bg-gray-100">
                  <img src={pet.photo} alt={pet.name} className="h-full w-full object-cover" />
                  <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
                    {pet.isVaccinated ? (
                      <Badge className="flex items-center gap-1 border border-[#E3D6EC] bg-[#EBDDFA] text-xs font-bold text-[#35124A] shadow-sm">
                        <CheckCircle2 className="h-3.5 w-3.5 text-[#35124A]" />
                        Vacinas em Dia
                      </Badge>
                    ) : (
                      <Badge className="flex items-center gap-1 border border-[#FECACA] bg-[#FEE2E2] text-xs font-bold text-[#DC2626] shadow-sm">
                        <AlertCircle className="h-3.5 w-3.5 text-[#DC2626]" />
                        Vacina Pendente
                      </Badge>
                    )}
                    {pet.isNeutered ? (
                      <Badge className="bg-white/90 text-xs font-bold text-gray-800 shadow-sm">
                        Castrado
                      </Badge>
                    ) : null}
                  </div>
                  <div className="absolute bottom-3 right-3 flex items-center gap-1 rounded-full bg-black/60 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-md">
                    <PetSpeciesIcon species={pet.species} className="h-3 w-3" />
                    {getPetSpeciesLabel(pet.species)} · Porte {pet.size}
                  </div>
                </div>

                <div className="p-5">
                  <div className="mb-1 flex items-center justify-between">
                    <h3 className="text-xl font-extrabold text-gray-900">{pet.name}</h3>
                    <span className="text-xs font-semibold text-gray-500">
                      {formatPetAge(pet.birthDate, pet.age)}
                    </span>
                  </div>
                  <p className="mb-3 text-xs font-medium text-[#66547A]">
                    {pet.breed} • {pet.gender}
                    {pet.weightKg ? ` • ${pet.weightKg} kg` : ''} • Energia:{' '}
                    <strong>{pet.energyLevel}</strong>
                  </p>
                  <div className="mb-4 space-y-1 rounded-xl border border-gray-100 bg-[#FAF5FC] p-3 text-xs text-gray-600">
                    <p>
                      <strong>Clínica vet:</strong> {pet.vetClinic}
                    </p>
                    <p>
                      <strong>Carteirinha:</strong>{' '}
                      {(pet.vaccinations ?? []).length > 0
                        ? `${pet.vaccinations.length} vacina(s) registrada(s)`
                        : pet.vaccineCardUrl
                          ? 'Arquivo enviado'
                          : 'Ainda não preenchida'}
                    </p>
                    <p>
                      <strong>Emergência:</strong> {pet.emergencyContact.name} (
                      {pet.emergencyContact.phone})
                    </p>
                    {pet.specialNeeds ? (
                      <p className="text-amber-800">
                        <strong>Cuidados:</strong> {pet.specialNeeds}
                      </p>
                    ) : null}
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {pet.behaviorTags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-md bg-[#EBDDFA] px-2 py-0.5 text-[11px] font-medium text-[#35124A]"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between gap-2 border-t border-gray-100 p-5 pt-0">
                <Link to={`/pets/${pet.id}`} className="flex-1">
                  <Button
                    variant="outline"
                    className="flex w-full items-center justify-center gap-1.5 rounded-xl border-gray-200 text-xs font-bold hover:bg-[#EBDDFA] hover:text-[#35124A]"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    Ver ficha
                  </Button>
                </Link>
                <Link to={`/pets/${pet.id}/editar`}>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={`Editar ${pet.name}`}
                    className="rounded-xl text-gray-400 hover:bg-[#EBDDFA] hover:text-[#35124A]"
                  >
                    <Pencil className="h-4 w-4" />
                  </Button>
                </Link>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => deletePet(pet.id)}
                  aria-label={`Excluir ${pet.name}`}
                  className="rounded-xl text-gray-400 hover:bg-red-50 hover:text-red-600"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
