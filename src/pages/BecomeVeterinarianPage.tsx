import { Link, useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion'
import { PageMeta } from '@/components/seo/PageMeta'
import { PAGE_META } from '@/lib/pageMeta'
import { useData } from '@/context/DataContext'
import { canOperateAsVet } from '@/lib/registrationAccess'
import { FREE_VET_SUMMARY } from '@/lib/veterinarian'

export default function BecomeVeterinarianPage() {
  const navigate = useNavigate()
  const { currentUser, isAuthenticated } = useData()
  const vetReady = canOperateAsVet(currentUser)

  const handleStart = () => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: '/seja-veterinario' } })
      return
    }
    if (vetReady) {
      navigate('/veterinario')
      return
    }
    navigate('/cadastro-veterinario')
  }

  return (
    <div className="mx-auto max-w-[900px] space-y-12 px-4 py-16">
      <PageMeta
        title={PAGE_META.becomeVeterinarian.title}
        description={PAGE_META.becomeVeterinarian.description}
      />

      <section className="space-y-4">
        <h1 className="text-3xl text-[#35124A] sm:text-4xl">Seja um veterinário parceiro</h1>
        <p className="leading-relaxed text-[#66547A]">
          Cadastre-se para aparecer no diretório da Zelkin Pet e ser acionado por tutores e
          anfitriões quando um pet precisar de atendimento. {FREE_VET_SUMMARY}
        </p>
        <Button
          onClick={handleStart}
          className="rounded-xl bg-[#FF6F59] font-bold text-[#35124A] hover:bg-[#F75A42]"
        >
          {vetReady ? 'Abrir meu cadastro profissional' : 'Quero me cadastrar grátis'}
        </Button>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl text-[#35124A]">Como funciona</h2>
        <ol className="list-decimal space-y-3 pl-5 leading-relaxed text-[#66547A]">
          <li>Crie sua conta ou entre com o e-mail já cadastrado.</li>
          <li>Informe CRMV, clínica, contato, cidade e os pets que você atende.</li>
          <li>Envie a carteira do CRMV. A equipe confere o registro antes da publicação.</li>
          <li>Depois de aprovado, seu perfil entra no diretório público.</li>
          <li>Tutores e anfitriões acionam você por telefone ou WhatsApp quando necessário.</li>
        </ol>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl text-[#35124A]">Perguntas frequentes</h2>
        <Accordion type="single" collapsible className="rounded-3xl border border-[#E3D6EC] bg-white px-4">
          {VET_FAQ.map((item) => (
            <AccordionItem key={item.question} value={item.question}>
              <AccordionTrigger className="text-left font-semibold text-[#35124A]">
                {item.question}
              </AccordionTrigger>
              <AccordionContent className="leading-relaxed text-[#66547A]">{item.answer}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </section>

      <p className="text-sm text-[#66547A]">
        Veja também o{' '}
        <Link to="/veterinarios" className="font-semibold text-[#5E2B7E]">
          diretório de veterinários
        </Link>
        , os{' '}
        <Link to="/termos" className="font-semibold text-[#5E2B7E]">
          Termos de Uso
        </Link>{' '}
        e a{' '}
        <Link to="/privacidade" className="font-semibold text-[#5E2B7E]">
          Privacidade
        </Link>
        .
      </p>
    </div>
  )
}

const VET_FAQ = [
  {
    question: 'Preciso pagar para me cadastrar?',
    answer:
      'Não. O cadastro é gratuito e não há mensalidade nem comissão. A Zelkin Pet não cobra do veterinário nem do tutor pelo acionamento.',
  },
  {
    question: 'Por que o cadastro passa por análise?',
    answer:
      'A verificação do CRMV protege tutores, anfitriões e a credibilidade dos profissionais publicados.',
  },
  {
    question: 'Preciso também ser tutor ou anfitrião?',
    answer:
      'Não. O cadastro profissional é independente. Você pode usar a mesma conta se já for tutor ou anfitrião.',
  },
  {
    question: 'Como serei acionado?',
    answer:
      'Seu telefone e WhatsApp ficam visíveis no diretório para contato direto quando houver necessidade.',
  },
]
