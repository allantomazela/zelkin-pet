import { FormEvent, useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useData } from '@/context/DataContext'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { BrandLogo } from '@/components/brand/BrandLogo'
import { PageMeta } from '@/components/seo/PageMeta'
import { PAGE_META } from '@/lib/pageMeta'
import { requireSupabase } from '@/lib/requireSupabase'
import { useToast } from '@/hooks/use-toast'
import { needsTutorRegistration } from '@/lib/registrationAccess'
import { isDisposableEmail, isStrongPassword, looksLikeFullName } from '@/lib/registrationRules'

export default function LoginPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const { toast } = useToast()
  const { isAuthenticated, authReady, currentUser } = useData()
  const from = (location.state as { from?: string } | null)?.from
  const redirectTo = from?.startsWith('/') && !from.startsWith('//') ? from : '/'

  useEffect(() => {
    if (!authReady || !isAuthenticated) return
    const canOpenIncomplete =
      redirectTo === '/perfil' || redirectTo === '/cadastro' || redirectTo === '/cadastro-anfitriao'
    navigate(!canOpenIncomplete && needsTutorRegistration(currentUser) ? '/cadastro' : redirectTo, {
      replace: true,
      state: !canOpenIncomplete && needsTutorRegistration(currentUser) ? { from: redirectTo } : undefined,
    })
  }, [authReady, currentUser, isAuthenticated, navigate, redirectTo])

  const [mode, setMode] = useState<'login' | 'signup'>('login')
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    setIsSubmitting(true)
    try {
      const client = requireSupabase()
      if (mode === 'signup') {
        if (!looksLikeFullName(fullName)) {
          throw new Error('Informe o nome completo, sem números.')
        }
        if (isDisposableEmail(email)) {
          throw new Error('Use um e-mail permanente, não temporário.')
        }
        if (!isStrongPassword(password)) {
          throw new Error('A senha precisa ter pelo menos 8 caracteres, com letra e número.')
        }
        const { data, error } = await client.auth.signUp({
          email,
          password,
          options: {
            data: { full_name: fullName.trim() },
            emailRedirectTo: `${window.location.origin}/`,
          },
        })
        if (error) throw error
        if (!data.session) {
          toast({
            title: 'Cadastro realizado com sucesso',
            description: 'Enviamos um e-mail para você confirmar a conta e entrar na plataforma.',
          })
          return
        }
      } else {
        const { error } = await client.auth.signInWithPassword({ email, password })
        if (error) throw error
      }
      navigate(mode === 'signup' ? '/cadastro' : redirectTo, {
        state: mode === 'signup' ? { from: redirectTo } : undefined,
      })
    } catch (error) {
      toast({
        title: mode === 'signup' ? 'Não foi possível criar a conta' : 'Não foi possível entrar',
        description: error instanceof Error ? error.message : 'Tente novamente.',
        variant: 'destructive',
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleGoogle = async () => {
    try {
      const { error } = await requireSupabase().auth.signInWithOAuth({
        provider: 'google',
        options: { redirectTo: `${window.location.origin}/` },
      })
      if (error) throw error
    } catch (error) {
      toast({
        title: 'Google ainda não está pronto',
        description:
          error instanceof Error
            ? error.message
            : 'Ative o login com Google no painel do Supabase.',
        variant: 'destructive',
      })
    }
  }

  return (
    <div className="mx-auto max-w-md px-4 py-10 sm:py-16">
      <PageMeta title={PAGE_META.login.title} description={PAGE_META.login.description} />
      <div className="space-y-6 rounded-3xl border border-[#E3D6EC] bg-white p-6 card-shadow sm:p-8">
        <div className="flex justify-center">
          <BrandLogo />
        </div>
        <div className="text-center">
          <h1 className="text-2xl text-[#35124A]">{mode === 'login' ? 'Entrar' : 'Criar conta'}</h1>
          <p className="text-sm text-[#66547A] mt-1">
            Crie a conta com e-mail ou Google. Depois você completa identidade, endereço e documentos.
          </p>
        </div>
        <form className="space-y-3" onSubmit={handleSubmit}>
          {mode === 'signup' ? (
            <div>
              <Label htmlFor="fullName">Nome completo</Label>
              <Input
                id="fullName"
                value={fullName}
                onChange={(event) => setFullName(event.target.value)}
                required
              />
            </div>
          ) : null}
          <div>
            <Label htmlFor="email">E-mail</Label>
            <Input
              id="email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
          </div>
          <div>
            <Label htmlFor="password">Senha</Label>
            <Input
              id="password"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              minLength={8}
              required
            />
            {mode === 'login' ? (
              <div className="pt-1 text-right">
                <Link to="/recuperar-senha" className="text-xs font-semibold text-[#5E2B7E]">
                  Esqueci minha senha
                </Link>
              </div>
            ) : null}
          </div>
          <Button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-[#FF6F59] text-[#35124A] hover:bg-[#F75A42]"
          >
            {mode === 'login' ? 'Entrar' : 'Criar conta'}
          </Button>
        </form>
        <Button variant="outline" className="w-full" onClick={handleGoogle}>
          Continuar com Google
        </Button>
        <button
          type="button"
          className="w-full text-sm text-[#5E2B7E] font-semibold"
          onClick={() => setMode(mode === 'login' ? 'signup' : 'login')}
        >
          {mode === 'login' ? 'Ainda não tem conta? Cadastre-se' : 'Já tenho conta'}
        </button>
        <p className="text-center text-xs text-[#66547A]">
          <Link to="/" className="text-[#5E2B7E] font-semibold">
            Voltar para explorar
          </Link>
        </p>
      </div>
    </div>
  )
}
