import { FormEvent, useState } from 'react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { BrandLogo } from '@/components/brand/BrandLogo'
import { PageMeta } from '@/components/seo/PageMeta'
import { PAGE_META } from '@/lib/pageMeta'
import { requireSupabase } from '@/lib/requireSupabase'

const RESET_SENT_MESSAGE =
  'Se este e-mail estiver cadastrado, enviaremos um link para você criar uma nova senha e continuar conectado.'

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    setIsSubmitting(true)

    try {
      await requireSupabase().auth.resetPasswordForEmail(email.trim(), {
        redirectTo: `${window.location.origin}/redefinir-senha`,
      })
    } catch {
      // A mensagem permanece igual para não indicar se o e-mail existe.
    } finally {
      setSubmitted(true)
      setIsSubmitting(false)
    }
  }

  return (
    <div className="mx-auto max-w-md px-4 py-10 sm:py-16">
      <PageMeta
        title={PAGE_META.forgotPassword.title}
        description={PAGE_META.forgotPassword.description}
      />
      <div className="space-y-6 rounded-3xl border border-[#E3D6EC] bg-white p-6 card-shadow sm:p-8">
        <div className="flex justify-center">
          <BrandLogo />
        </div>
        <div className="text-center">
          <h1 className="text-2xl text-[#35124A]">Esqueci minha senha</h1>
          <p className="text-sm text-[#66547A] mt-1">
            Informe o e-mail da conta. Enviaremos um link para você criar uma nova senha.
          </p>
        </div>

        {submitted ? (
          <p className="text-sm text-[#35124A] leading-relaxed">{RESET_SENT_MESSAGE}</p>
        ) : (
          <form className="space-y-3" onSubmit={handleSubmit}>
            <div>
              <Label htmlFor="resetEmail">E-mail</Label>
              <Input
                id="resetEmail"
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
              />
            </div>
            <Button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-[#FF6F59] text-[#35124A] hover:bg-[#F75A42]"
            >
              Enviar link
            </Button>
          </form>
        )}

        <p className="text-center text-xs text-[#66547A]">
          <Link to="/login" className="text-[#5E2B7E] font-semibold">
            Voltar para entrar
          </Link>
        </p>
      </div>
    </div>
  )
}
