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
import { canOperateAsHost, needsTutorRegistration } from '@/lib/registrationAccess'
import { FREE_LISTING_SUMMARY, PLATFORM_COMMISSION_PERCENT } from '@/lib/platformFee'

export default function BecomeHostPage() {
  const navigate = useNavigate()
  const { currentUser, isAuthenticated } = useData()
  const hostReady = canOperateAsHost(currentUser)

  const handleStart = () => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: '/seja-anfitriao' } })
      return
    }

    if (needsTutorRegistration(currentUser)) {
      navigate('/cadastro', { state: { from: '/cadastro-anfitriao' } })
      return
    }

    if (hostReady) {
      navigate('/host')
      return
    }

    navigate('/cadastro-anfitriao')
  }

  return (
    <div className="max-w-[900px] mx-auto px-4 py-16 space-y-12">
      <PageMeta title={PAGE_META.becomeHost.title} description={PAGE_META.becomeHost.description} />

      <section className="space-y-4">
        <h1 className="text-3xl sm:text-4xl text-[#35124A]">Seja um anfitrião</h1>
        <p className="text-[#66547A] leading-relaxed">
          Publique seu espaço, defina as datas disponíveis e receba pedidos de reserva de tutores.
          Você conversa pelo chat e registra o diário da estadia com fotos. {FREE_LISTING_SUMMARY}
        </p>
        <Button
          onClick={handleStart}
          className="bg-[#FF6F59] text-[#35124A] hover:bg-[#F75A42] font-bold rounded-xl"
        >
          {hostReady ? 'Abrir painel do anfitrião' : 'Quero anunciar'}
        </Button>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl text-[#35124A]">Como funciona</h2>
        <ol className="space-y-3 text-[#66547A] leading-relaxed list-decimal pl-5">
          <li>Crie sua conta ou entre com o e-mail já cadastrado.</li>
          <li>Complete o cadastro de tutor com identidade, endereço e documentos.</li>
          <li>Envie o cadastro de anfitrião com o local da hospedagem, regras e Pix.</li>
          <li>Publique o anúncio grátis, com fotos, preço, regras e localização.</li>
          <li>Quando a reserva for paga, a plataforma retém {PLATFORM_COMMISSION_PERCENT}% e repassa o restante.</li>
          <li>Marque as datas disponíveis no calendário.</li>
          <li>Receba o pedido, converse com o tutor e acompanhe a estadia pelo painel.</li>
        </ol>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl text-[#35124A]">Requisitos</h2>
        <ul className="space-y-3 text-[#66547A] leading-relaxed list-disc pl-5">
          <li>Ter cadastro de tutor aprovado, com CPF, endereço e documentos.</li>
          <li>Informar o endereço onde o pet será recebido, contato de emergência e regras da casa.</li>
          <li>Enviar comprovante de endereço e chave Pix para o pagamento futuro.</li>
          <li>Informar dados verdadeiros do espaço, das regras e da disponibilidade.</li>
          <li>Responder aos pedidos de reserva pelo painel.</li>
          <li>Usar o chat e o diário da estadia durante a hospedagem.</li>
        </ul>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl text-[#35124A]">Perguntas frequentes</h2>
        <Accordion type="single" collapsible className="bg-white rounded-3xl border border-[#E3D6EC] px-4">
          {HOST_FAQ.map((item) => (
            <AccordionItem key={item.question} value={item.question}>
              <AccordionTrigger className="text-left text-[#35124A] font-semibold">
                {item.question}
              </AccordionTrigger>
              <AccordionContent className="text-[#66547A] leading-relaxed">
                {item.answer}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </section>

      <p className="text-sm text-[#66547A]">
        Dúvidas sobre a conta? Veja também os{' '}
        <Link to="/termos" className="text-[#5E2B7E] font-semibold">
          Termos de Uso
        </Link>{' '}
        e a{' '}
        <Link to="/privacidade" className="text-[#5E2B7E] font-semibold">
          Privacidade
        </Link>
        .
      </p>
    </div>
  )
}

const HOST_FAQ = [
  {
    question: 'Preciso pagar para anunciar?',
    answer:
      'Não. Publicar o anúncio é grátis e não há mensalidade. A Zelkin Pet só recebe quando a reserva é paga: retém 12% e repassa o restante ao anfitrião. Reserva cancelada sem pagamento não gera comissão. O pagamento online da reserva ainda não está disponível na plataforma.',
  },
  {
    question: 'Quando a plataforma recebe a comissão?',
    answer:
      'Somente depois que a reserva for paga e o anfitrião também receber. A taxa de 12% sai do valor da estadia no repasse, sem cobrança extra para publicar o anúncio.',
  },
  {
    question: 'Eu escolho o preço e as datas?',
    answer: 'Sim. Você define a tarifa, as regras do espaço e os dias em que pode receber pets.',
  },
  {
    question: 'A reserva é confirmada na hora?',
    answer:
      'Depende do anúncio. Alguns espaços aceitam reserva instantânea; outros pedem a sua aprovação.',
  },
  {
    question: 'Como acompanho a estadia?',
    answer: 'Pelo chat da reserva e pelo diário, onde o anfitrião registra fotos e atualizações.',
  },
]
