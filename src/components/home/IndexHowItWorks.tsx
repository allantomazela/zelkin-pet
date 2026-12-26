import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, CheckCircle2 } from 'lucide-react'
import { Button } from '@/components/ui/button'

export function IndexHowItWorks() {
  return (
    <>
      <section id="como-funciona" className="py-20 bg-white border-t border-gray-100">
        <div className="max-w-[1200px] mx-auto px-4">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <span className="text-xs font-bold uppercase tracking-wider text-[#35124A] bg-[#EBDDFA] px-3.5 py-1 rounded-full">
              Simples & Seguro
            </span>
            <h2 className="text-3xl font-extrabold text-[#35124A] tracking-tight mt-3 mb-3">
              Como Funciona o Zelkin Pet
            </h2>
            <p className="text-sm text-[#66547A]">
              Acompanhe o pet do check-in ao retorno, com conversa e fotos da estadia.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
            <HowItWorksCard
              step="1"
              title="Cadastre seu pet"
              description="Crie a ficha médica e comportamental do seu pet, seja cão, gato, ave, réptil ou outro animal, com vacinas, hábitos e contato de emergência."
            >
              <div className="mt-6 pt-4 border-t border-gray-200/60">
                <Link
                  to="/pets/novo"
                  className="text-xs font-bold text-[#35124A] hover:text-[#F75A42] flex items-center gap-1"
                >
                  Cadastrar meu pet agora <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </HowItWorksCard>
            <HowItWorksCard
              step="2"
              title="Encontre o anfitrião ideal"
              description="Filtre por quintal gramado, telas de proteção, ausência de outros pets e proximidade veterinária. Alguns anúncios pedem aprovação; outros aceitam reserva instantânea."
            >
              <div className="mt-6 pt-4 border-t border-gray-200/60">
                <span className="flex items-start gap-1 text-xs font-semibold text-gray-500">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#FF6F59]" /> Anfitriões com perfil e anúncio na plataforma
                </span>
              </div>
            </HowItWorksCard>
            <HowItWorksCard
              step="3"
              title="Acompanhe com diário de bordo"
              description="Receba fotos diárias, atualizações de humor, registros de alimentação e passeios direto no chat durante toda a estadia do pet."
            >
              <div className="mt-6 pt-4 border-t border-gray-200/60">
                <span className="flex items-start gap-1 text-xs font-semibold text-gray-500">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#FF6F59]" /> Fotos e registros no diário da estadia
                </span>
              </div>
            </HowItWorksCard>
          </div>
        </div>
      </section>

      <section className="py-16 bg-[#35124A] text-white">
        <div className="max-w-[1200px] mx-auto px-4 flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="max-w-xl">
            <span className="bg-white/20 text-white text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider">
              Anuncie no Zelkin Pet
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight mt-3 mb-2">
              Você tem espaço seguro e adora animais?
            </h2>
            <p className="text-sm text-white/90 leading-relaxed">
              Anunciar é grátis. Defina suas tarifas, escolha as datas disponíveis e receba pedidos
              pelo painel. A Zelkin Pet só retém 12% quando a reserva é paga.
            </p>
          </div>
          <Link to="/seja-anfitriao">
            <Button className="bg-[#FF6F59] text-[#35124A] hover:bg-[#F75A42] text-sm font-extrabold px-8 py-6 rounded-2xl shadow-xl btn-hover-effect">
              Seja um Anfitrião
            </Button>
          </Link>
        </div>
      </section>

      <section className="border-t border-gray-100 bg-[#FAF5FC] py-16">
        <div className="mx-auto flex max-w-[1200px] flex-col items-center justify-between gap-8 px-4 md:flex-row">
          <div className="max-w-xl">
            <span className="rounded-full bg-[#EBDDFA] px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#35124A]">
              Rede de cuidado
            </span>
            <h2 className="mt-3 mb-2 text-2xl font-extrabold tracking-tight text-[#35124A] sm:text-3xl">
              Veterinário parceiro, cadastro gratuito
            </h2>
            <p className="text-sm leading-relaxed text-[#66547A]">
              Profissionais verificados entram no diretório sem mensalidade e podem ser acionados
              quando o pet precisar. A presença deles aumenta a credibilidade da Zelkin Pet.
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Link to="/veterinarios">
              <Button className="rounded-2xl bg-[#35124A] px-8 py-6 text-sm font-extrabold text-white hover:bg-[#4A1C66]">
                Ver veterinários
              </Button>
            </Link>
            <Link to="/seja-veterinario">
              <Button className="rounded-2xl bg-[#FF6F59] px-8 py-6 text-sm font-extrabold text-[#35124A] hover:bg-[#F75A42]">
                Sou veterinário
              </Button>
            </Link>
          </div>
        </div>
      </section>

      <section className="border-t border-gray-100 bg-white py-16">
        <div className="mx-auto flex max-w-[1200px] flex-col items-center justify-between gap-8 px-4 md:flex-row">
          <div className="max-w-xl">
            <span className="rounded-full bg-[#FFF4F1] px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#35124A]">
              Passeios com segurança
            </span>
            <h2 className="mt-3 mb-2 text-2xl font-extrabold tracking-tight text-[#35124A] sm:text-3xl">
              Dog walker com cadastro validado
            </h2>
            <p className="text-sm leading-relaxed text-[#66547A]">
              Só entra no diretório quem já teve a identidade aprovada na Zelkin Pet. O sistema
              confere os dados do passeio e publica o perfil quando estiver consistente.
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Link to="/dog-walkers">
              <Button className="rounded-2xl bg-[#35124A] px-8 py-6 text-sm font-extrabold text-white hover:bg-[#4A1C66]">
                Ver dog walkers
              </Button>
            </Link>
            <Link to="/seja-dog-walker">
              <Button className="rounded-2xl bg-[#FF6F59] px-8 py-6 text-sm font-extrabold text-[#35124A] hover:bg-[#F75A42]">
                Quero ser dog walker
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </>
  )
}

function HowItWorksCard({
  step,
  title,
  description,
  children,
}: {
  step: string
  title: string
  description: string
  children: ReactNode
}) {
  return (
    <div className="bg-[#FAF5FC] rounded-3xl p-8 border border-gray-100 card-shadow relative group hover:border-[#FF6F59]/40 transition-all">
      <div className="w-14 h-14 rounded-2xl bg-[#EBDDFA] text-[#35124A] flex items-center justify-center font-extrabold text-xl mb-6 shadow-sm group-hover:scale-110 transition-transform">
        {step}
      </div>
      <h3 className="text-lg font-bold text-gray-900 mb-2">{title}</h3>
      <p className="text-sm text-[#66547A] leading-relaxed">{description}</p>
      {children}
    </div>
  )
}
