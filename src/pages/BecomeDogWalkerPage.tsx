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
import { canOperateAsWalker, needsTutorRegistration } from '@/lib/registrationAccess'
import { FREE_WALKER_SUMMARY } from '@/lib/dogWalker'

export default function BecomeDogWalkerPage() {
  const navigate = useNavigate()
  const { currentUser, isAuthenticated } = useData()
  const walkerReady = canOperateAsWalker(currentUser)

  const handleStart = () => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: '/seja-dog-walker' } })
      return
    }
    if (walkerReady) {
      navigate('/dog-walker')
      return
    }
    if (needsTutorRegistration(currentUser)) {
      navigate('/cadastro')
      return
    }
    navigate('/cadastro-dog-walker')
  }

  return (
    <div className="mx-auto max-w-[900px] space-y-12 px-4 py-16">
      <PageMeta
        title={PAGE_META.becomeDogWalker.title}
        description={PAGE_META.becomeDogWalker.description}
      />

      <section className="space-y-4">
        <h1 className="text-3xl text-[#35124A] sm:text-4xl">Seja um dog walker parceiro</h1>
        <p className="leading-relaxed text-[#66547A]">
          Pessoas com cadastro aprovado na Zelkin Pet podem oferecer passeios para cães e aparecer no
          diretório público. {FREE_WALKER_SUMMARY}
        </p>
        <Button
          onClick={handleStart}
          className="rounded-xl bg-[#FF6F59] font-bold text-[#35124A] hover:bg-[#F75A42]"
        >
          {walkerReady ? 'Abrir minha área de dog walker' : 'Quero me cadastrar'}
        </Button>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl text-[#35124A]">Como funciona</h2>
        <ol className="list-decimal space-y-3 pl-5 leading-relaxed text-[#66547A]">
          <li>Entre na conta e conclua o cadastro de identidade, com documentos e aprovação.</li>
          <li>Informe contato, região de atendimento, portes, disponibilidade e como o passeio acontece.</li>
          <li>O sistema confere identidade, documentos e dados do passeio. Sem inconsistência, o perfil entra no diretório.</li>
          <li>Tutores pedem o passeio pela plataforma. Você aceita ou recusa e, depois do aceite, o tutor acompanha sua posição aproximada.</li>
        </ol>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl text-[#35124A]">Perguntas frequentes</h2>
        <Accordion type="single" collapsible className="rounded-3xl border border-[#E3D6EC] bg-white px-4">
          {WALKER_FAQ.map((item) => (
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
        <Link to="/dog-walkers" className="font-semibold text-[#5E2B7E]">
          diretório de dog walkers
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

const WALKER_FAQ = [
  {
    question: 'Quem pode se cadastrar?',
    answer:
      'Somente pessoas com conta na Zelkin Pet e cadastro de identidade totalmente aprovado. Sem essa validação o formulário de dog walker não abre.',
  },
  {
    question: 'Preciso pagar para me cadastrar?',
    answer:
      'Não. O cadastro é gratuito e não há mensalidade nem comissão nesta etapa. O pedido chega pela plataforma; o telefone do tutor aparece depois do aceite.',
  },
  {
    question: 'Como o cadastro é validado?',
    answer:
      'O sistema confere se a identidade já está aprovada, se os documentos existem e se telefone, endereço e dados do passeio estão completos. Só cadastros com inconsistência ficam em análise.',
  },
  {
    question: 'Como serei acionado?',
    answer:
      'O tutor pede o passeio pela plataforma. Você aceita ou recusa na sua área. Depois do aceite, o tutor acompanha o status e a posição aproximada até a conclusão.',
  },
]
