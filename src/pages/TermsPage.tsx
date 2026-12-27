import { PageMeta } from '@/components/seo/PageMeta'
import { PAGE_META } from '@/lib/pageMeta'

export default function TermsPage() {
  return (
    <div className="max-w-[800px] mx-auto px-4 py-16 space-y-6">
      <PageMeta title={PAGE_META.terms.title} description={PAGE_META.terms.description} />
      <h1 className="text-3xl text-[#35124A]">Termos de Uso</h1>
      <p className="text-[#66547A] leading-relaxed">
        O Zelkin Pet conecta tutores e anfitriões para hospedagem e daycare de pets. Ao criar uma
        conta, você se responsabiliza pelos dados informados, pelo cuidado do seu animal e pelo uso
        respeitoso da plataforma. O uso de reservas e anúncios exige cadastro completo, com 18 anos
        ou mais, documentos verdadeiros e aceite destes termos e da política de privacidade.
      </p>
      <p className="text-[#66547A] leading-relaxed">
        Ao cadastrar um pet, o tutor informa idade, rotina, saúde e a carteirinha de vacinação, seja
        preenchendo os dados no sistema, enviando a foto da carteirinha física, ou fazendo as duas
        coisas. Esses dados são usados para a segurança da estadia e do passeio. O tutor declara que
        as informações são verdadeiras e assume a responsabilidade por elas, inclusive sob as leis
        aplicáveis. Informação falsa pode impedir reservas e levar à suspensão da conta. A Zelkin Pet
        não substitui o veterinário e não confere o carimbo da carteirinha.
      </p>
      <p className="text-[#66547A] leading-relaxed">
        As reservas dependem da disponibilidade do anúncio e, quando o anfitrião exigir, da aprovação
        da solicitação. Publicar anúncio é grátis e não há mensalidade. A Zelkin Pet só recebe
        quando a reserva é paga: retém 12% do valor da estadia e repassa o restante ao anfitrião.
        Reserva cancelada sem pagamento não gera comissão. O pagamento online ainda não está
        disponível; nenhuma cobrança de cartão é feita no momento da reserva.
      </p>
      <p className="text-[#66547A] leading-relaxed">
        Veterinários podem se cadastrar gratuitamente para serem acionados quando necessário. A
        publicação no diretório depende da conferência do CRMV. A Zelkin Pet não cobra mensalidade
        nem comissão desse cadastro profissional.
      </p>
      <p className="text-[#66547A] leading-relaxed">
        Dog walkers só podem se cadastrar depois que a identidade estiver totalmente aprovada. O
        sistema confere os dados do serviço e publica o perfil quando não houver inconsistência. O
        cadastro é gratuito. O tutor pode pedir o passeio pela plataforma; o dog walker aceita ou
        recusa o chamado. Depois do aceite, o tutor acompanha o status e a posição aproximada do
        dog walker até a conclusão. O contato complementar pode seguir pelo telefone ou WhatsApp
        informado. O dog walker pode ficar disponível no mapa com posição aproximada e deve
        encerrar o compartilhamento quando não estiver atendendo.
      </p>
      <p className="text-[#66547A] leading-relaxed">
        Conteúdos falsos, ofensivos ou que coloquem pessoas ou animais em risco podem ser removidos,
        e a conta pode ser suspensa. Cadastros inconsistentes podem ficar em análise até a
        conferência da equipe. A comissão de 12% vale para o lançamento e poderá ser revista quando
        o pagamento online entrar em operação.
      </p>
    </div>
  )
}
