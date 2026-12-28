import type { Dispatch, SetStateAction } from 'react'
import type { Pet, User } from '@/types'

type ToastFn = (input: { title: string; description?: string; variant?: 'destructive' }) => void

export function createPetActions(
  setPets: Dispatch<SetStateAction<Pet[]>>,
  currentUser: User,
  toast: ToastFn,
) {
  return {
    addPet: (petData: Omit<Pet, 'id' | 'ownerId'>) => {
      const newPet: Pet = {
        ...petData,
        id: `pet-${Date.now()}`,
        ownerId: currentUser.id,
        vaccinations: petData.vaccinations ?? [],
        rating: 5.0,
        reviewsCount: 0,
      }
      setPets((prev) => [newPet, ...prev])
      toast({
        title: 'Pet cadastrado com sucesso!',
        description: `${newPet.name} já pode ser selecionado nas suas reservas.`,
      })
    },
    updatePet: (id: string, updatedFields: Partial<Pet>) => {
      setPets((prev) => prev.map((pet) => (pet.id === id ? { ...pet, ...updatedFields } : pet)))
      toast({
        title: 'Perfil atualizado!',
        description: 'As alterações do pet foram salvas.',
      })
    },
    deletePet: (id: string) => {
      setPets((prev) => prev.filter((pet) => pet.id !== id))
      toast({
        title: 'Pet removido',
        description: 'O perfil foi excluído da sua lista.',
      })
    },
  }
}
