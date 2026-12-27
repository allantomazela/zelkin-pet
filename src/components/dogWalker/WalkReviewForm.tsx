import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { StarSelector } from '@/components/reviews/StarSelector'

interface WalkReviewFormProps {
  walkerName: string
  busy: boolean
  onSubmit: (rating: number, comment: string) => Promise<void>
}

export function WalkReviewForm({ walkerName, busy, onSubmit }: WalkReviewFormProps) {
  const [rating, setRating] = useState(5)
  const [comment, setComment] = useState('')

  return (
    <div className="space-y-3 rounded-2xl border border-[#E3D6EC] bg-[#FAF5FC] p-3">
      <p className="text-sm font-bold text-[#35124A]">Avalie {walkerName || 'o dog walker'}</p>
      <p className="text-xs text-[#66547A]">
        Sua nota atualiza a reputação e ajuda o parceiro a aparecer nos destaques da busca.
      </p>
      <StarSelector value={rating} onChange={setRating} />
      <Textarea
        value={comment}
        maxLength={500}
        placeholder="Comentário opcional"
        onChange={(event) => setComment(event.target.value)}
        className="min-h-20 rounded-xl border-[#E3D6EC] bg-white"
      />
      <Button
        type="button"
        disabled={busy}
        onClick={() => void onSubmit(rating, comment)}
        className="bg-[#FF6F59] font-bold text-[#35124A] hover:bg-[#F75A42]"
      >
        Enviar avaliação
      </Button>
    </div>
  )
}
