import { Link } from 'react-router-dom'
import { PageMeta } from '@/components/seo/PageMeta'
import { PAGE_META } from '@/lib/pageMeta'
import { SITE_CONTACT } from '@/lib/siteContact'

export default function PrivacyPage() {
  return (
    <div className="max-w-[800px] mx-auto px-4 py-16 space-y-6">
      <PageMeta title={PAGE_META.privacy.title} description={PAGE_META.privacy.description} />
      <h1 className="text-3xl text-[#35124A]">Privacidade e Cookies</h1>
      <p className="text-[#66547A] leading-relaxed">
        O Zelkin Pet trata dados pessoais para criar a conta, autenticar o acesso, validar o
        cadastro, publicar anúncios, registrar pets, reservas, mensagens e avaliações. Isso inclui
        nome completo, CPF, data de nascimento, telefone, endereço, foto de documento, selfie,
        comprovante de residência, chave Pix do anfitrião, CRMV e carteira profissional do
        veterinário, dados de atendimento do dog walker, além de informações de saúde, idade, peso,
        microchip, rotina e carteirinha de vacinação do pet, incluindo a foto da carteirinha quando
        enviada. O tutor declara a veracidade desses dados e se responsabiliza por eles.
      </p>
      <p className="text-[#66547A] leading-relaxed">
        A autenticação usa e-mail e senha ou Google. A sessão fica no navegador para manter o login.
        Documentos de identidade e comprovantes ficam em armazenamento privado e só podem ser vistos
        pelo titular e pela administração. A carteirinha de vacinação também fica em armazenamento
        privado: o tutor vê o arquivo do próprio pet, a administração pode conferir, e o anfitrião
        só acessa quando houver reserva. Fotos de pets, anúncios e diário da estadia são
        armazenadas para o funcionamento do serviço. O cadastro passa por regras automáticas de
        validação e, quando houver inconsistência, por revisão humana.
      </p>
      <p className="text-[#66547A] leading-relaxed">
        Se você autorizar, o Zelkin Pet usa a localização do navegador para identificar sua cidade e
        preencher a busca de acomodações. Guardamos no aparelho a cidade escolhida. Você pode recusar
        e escolher a cidade manualmente.
      </p>
      <p className="text-[#66547A] leading-relaxed">
        O dog walker pode autorizar o compartilhamento da localização enquanto estiver disponível no
        mapa. Nesse caso, guardamos só uma posição aproximada e recente, visível para quem busca
        profissionais próximos. Ao sair do mapa, a disponibilidade deixa de ser pública. A posição
        exata da casa não é publicada no diretório. No pedido de passeio, a plataforma usa a posição
        aproximada do tutor para oferecer o chamado ao parceiro, que pode aceitar ou recusar. Depois
        do aceite, o tutor daquele pedido acompanha a posição aproximada do dog walker até o passeio
        ser concluído. Essa posição deixa de ser pública no mapa e fica visível só para as duas
        partes do passeio.
      </p>
      <p className="text-[#66547A] leading-relaxed">
        {SITE_CONTACT.email ? (
          <>
            Você pode pedir correção ou exclusão dos seus dados pelo e-mail{' '}
            <a href={`mailto:${SITE_CONTACT.email}`} className="text-[#5E2B7E] font-semibold">
              {SITE_CONTACT.email}
            </a>
            .{' '}
          </>
        ) : (
          <>
            Você pode pedir correção ou exclusão dos seus dados pela{' '}
            <Link to="/contato" className="text-[#5E2B7E] font-semibold">
              página de contato
            </Link>
            .{' '}
          </>
        )}
        Não vendemos dados pessoais. Esta política será ampliada quando o pagamento online e os
        canais de atendimento estiverem ativos.
      </p>
    </div>
  )
}
