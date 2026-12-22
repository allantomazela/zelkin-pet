import { useData } from '@/context/DataContext'

export default function AdminPage() {
  const { currentUser, users, listings, bookings } = useData()

  if (!currentUser.isAdmin) {
    return (
      <div className="max-w-[900px] mx-auto px-4 py-16">
        <h1 className="text-3xl text-[#35124A] mb-3">Acesso restrito</h1>
        <p className="text-[#66547A] leading-relaxed">
          Esta área é só para a equipe administrativa do Zelkin Pet.
        </p>
      </div>
    )
  }

  return (
    <div className="max-w-[900px] mx-auto px-4 py-16 space-y-4">
      <h1 className="text-3xl text-[#35124A]">Painel administrativo</h1>
      <p className="text-[#66547A]">Usuários: {users.length}</p>
      <p className="text-[#66547A]">Anúncios: {listings.length}</p>
      <p className="text-[#66547A]">Reservas visíveis: {bookings.length}</p>
    </div>
  )
}
