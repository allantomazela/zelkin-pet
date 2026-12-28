import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { useToast } from '@/hooks/use-toast'
import { describeRegistrationFlags } from '@/lib/registrationFlags'
import {
  createKycSignedUrl,
  listPendingRegistrationReviews,
  listPendingReviewContacts,
  loadOwnDocuments,
  reviewRegistration,
} from '@/services/registration'
import type { User } from '@/types'

interface PendingReview {
  id: string
  user_id: string
  persona: string
  risk_flags: string[]
  created_at: string
}

export function AdminRegistrationQueue({ users }: { users: User[] }) {
  const { toast } = useToast()
  const [reviews, setReviews] = useState<PendingReview[]>([])
  const [emails, setEmails] = useState<Record<string, string>>({})
  const [notes, setNotes] = useState<Record<string, string>>({})
  const [busyId, setBusyId] = useState('')

  const reload = () =>
    Promise.all([listPendingRegistrationReviews(), listPendingReviewContacts()])
      .then(([rows, contacts]) => {
        setReviews(rows as PendingReview[])
        setEmails(Object.fromEntries(contacts.map((item) => [item.user_id, item.email])))
      })
      .catch((error: unknown) => {
        toast({
          title: 'Não foi possível carregar a fila',
          description: error instanceof Error ? error.message : 'Tente novamente.',
          variant: 'destructive',
        })
      })

  useEffect(() => {
    void Promise.all([listPendingRegistrationReviews(), listPendingReviewContacts()])
      .then(([rows, contacts]) => {
        setReviews(rows as PendingReview[])
        setEmails(Object.fromEntries(contacts.map((item) => [item.user_id, item.email])))
      })
      .catch((error: unknown) => {
        toast({
          title: 'Não foi possível carregar a fila',
          description: error instanceof Error ? error.message : 'Tente novamente.',
          variant: 'destructive',
        })
      })
  }, [toast])

  const handleReview = async (reviewId: string, approve: boolean) => {
    setBusyId(reviewId)
    try {
      await reviewRegistration(reviewId, approve, notes[reviewId] ?? '')
      await reload()
      toast({ title: approve ? 'Cadastro aprovado' : 'Cadastro recusado' })
    } catch (error) {
      toast({
        title: 'Não foi possível revisar',
        description: error instanceof Error ? error.message : 'Tente novamente.',
        variant: 'destructive',
      })
    } finally {
      setBusyId('')
    }
  }

  const openDocuments = async (userId: string) => {
    try {
      const documents = await loadOwnDocuments(userId)
      for (const document of documents) {
        const url = await createKycSignedUrl(document.storage_path)
        window.open(url, '_blank', 'noopener,noreferrer')
      }
    } catch (error) {
      toast({
        title: 'Não foi possível abrir os documentos',
        description: error instanceof Error ? error.message : 'Tente novamente.',
        variant: 'destructive',
      })
    }
  }

  if (reviews.length === 0) {
    return <p className="text-[#66547A]">Nenhum cadastro aguardando revisão.</p>
  }

  return (
    <div className="space-y-4">
      {reviews.map((review) => {
        const user = users.find((item) => item.id === review.user_id)
        return (
          <article key={review.id} className="space-y-3 rounded-3xl border border-[#E3D6EC] bg-white p-4">
            <div>
              <h3 className="text-lg text-[#35124A]">
                {user?.name || 'Conta'} · {personaLabel(review.persona)}
              </h3>
              <p className="text-sm text-[#66547A]">{emails[review.user_id]}</p>
            </div>
            <ul className="list-disc space-y-1 pl-5 text-sm text-[#66547A]">
              {describeRegistrationFlags(review.risk_flags).map((flag) => (
                <li key={flag}>{flag}</li>
              ))}
            </ul>
            <Textarea
              value={notes[review.id] ?? ''}
              onChange={(event) => setNotes((current) => ({ ...current, [review.id]: event.target.value }))}
              placeholder="Observação interna da revisão"
            />
            <div className="flex flex-wrap gap-2">
              <Button type="button" variant="outline" onClick={() => void openDocuments(review.user_id)}>
                Abrir documentos
              </Button>
              <Button
                type="button"
                disabled={busyId === review.id}
                onClick={() => void handleReview(review.id, true)}
                className="bg-[#FF6F59] text-[#35124A] hover:bg-[#F75A42]"
              >
                Aprovar
              </Button>
              <Button
                type="button"
                variant="outline"
                disabled={busyId === review.id}
                onClick={() => void handleReview(review.id, false)}
              >
                Recusar
              </Button>
            </div>
          </article>
        )
      })}
    </div>
  )
}

function personaLabel(persona: string) {
  if (persona === 'host') return 'Anfitrião'
  if (persona === 'vet') return 'Veterinário'
  if (persona === 'walker') return 'Dog walker'
  return 'Tutor'
}
