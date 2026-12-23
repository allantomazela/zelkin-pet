import { FormEvent, useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { BrandLogo } from '@/components/brand/BrandLogo'
import { PageMeta } from '@/components/seo/PageMeta'
import { PAGE_META } from '@/lib/pageMeta'
import { requireSupabase } from '@/lib/requireSupabase'
import { useToast } from '@/hooks/use-toast'

export default function ResetPasswordPage() {
  const navigate = useNavigate()
  const { toast } = useToast()
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [status, setStatus] = useState<'loading' | 'ready' | 'invalid'>('loading')

  useEffect(() => {
    let cancelled = false

    try {
      const client = requireSupabase()

      const markReady = () => {
        if (!cancelled) setStatus('ready')
      }

      const { data } = client.auth.onAuthStateChange((event, session) => {
        if (event === 'PASSWORD_RECOVERY' || session) markReady()
      })

      void client.auth.getSession().then(({ data: sessionData }) => {
        if (sessionData.session) {
          markReady()
          return
        }

        window.setTimeout(() => {
          if (!cancelled) {
            setStatus((current) => (current === 'ready' ? current : 'invalid'))
          }
        }, 1500)
      })

      return () => {
        cancelled = true
        data.subscription.unsubscribe()
      }
    } catch {
      setStatus('invalid')
      return undefined
    }
  }, [])

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()

    if (password !== confirmPassword) {
      toast({
        title: 'As senhas não conferem',
        description: 'Digite a mesma senha nos dois campos.',
        variant: 'destructive',
      })
      return
    }

    setIsSubmitting(true)
    try {
      const { error } = await requireSupabase().auth.updateUser({ password })
      if (error) throw error
      toast({ title: 'Senha atualizada', description: 'Você já pode usar a nova senha.' })
      navigate('/')
    } catch (error) {
      toast({
        title: 'Não foi possível atualizar a senha',
        description: error instanceof Error ? error.message : 'Peça um novo link e tente de novo.',
        variant: 'destructive',
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="mx-auto max-w-md px-4 py-10 sm:py-16">
      <PageMeta
        title={PAGE_META.resetPassword.title}
        description={PAGE_META.resetPassword.description}
      />
      <div className="space-y-6 rounded-3xl border border-[#E3D6EC] bg-white p-6 card-shadow sm:p-8">
        <div className="flex justify-center">
          <BrandLogo />
        </div>
        <div className="text-center">
          <h1 className="text-2xl text-[#35124A]">Criar nova senha</h1>
        </div>

        {status === 'loading' ? (
          <p className="text-sm text-[#66547A] text-center">Conferindo o link...</p>
        ) : null}

        {status === 'invalid' ? (
          <div className="space-y-4">
            <p className="text-sm text-[#66547A] leading-relaxed">
              Este link é inválido ou já venceu. Peça um novo e-mail para criar a senha.
            </p>
            <Button asChild className="w-full bg-[#FF6F59] text-[#35124A] hover:bg-[#F75A42]">
              <Link to="/recuperar-senha">Pedir novo link</Link>
            </Button>
          </div>
        ) : null}

        {status === 'ready' ? (
          <form className="space-y-3" onSubmit={handleSubmit}>
            <div>
              <Label htmlFor="newPassword">Nova senha</Label>
              <Input
                id="newPassword"
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                minLength={8}
                required
              />
            </div>
            <div>
              <Label htmlFor="confirmPassword">Confirmar senha</Label>
              <Input
                id="confirmPassword"
                type="password"
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                minLength={8}
                required
              />
            </div>
            <Button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-[#FF6F59] text-[#35124A] hover:bg-[#F75A42]"
            >
              Salvar nova senha
            </Button>
          </form>
        ) : null}
      </div>
    </div>
  )
}
