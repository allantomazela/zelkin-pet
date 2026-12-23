import type { ReactNode } from 'react'
import { PageMeta } from '@/components/seo/PageMeta'
import { PAGE_META } from '@/lib/pageMeta'
import { getWhatsAppHref, hasSiteContactDetails, SITE_CONTACT } from '@/lib/siteContact'

export default function ContactPage() {
  const whatsappHref = getWhatsAppHref(SITE_CONTACT.whatsapp)

  return (
    <div className="max-w-[800px] mx-auto px-4 py-16 space-y-6">
      <PageMeta title={PAGE_META.contact.title} description={PAGE_META.contact.description} />
      <h1 className="text-3xl text-[#35124A]">Contato</h1>
      <p className="text-[#66547A] leading-relaxed">
        Use esta página para falar com o Zelkin Pet e para pedir correção ou exclusão de dados
        pessoais.
      </p>

      {hasSiteContactDetails() ? (
        <dl className="bg-white rounded-3xl border border-[#E3D6EC] p-6 space-y-4 card-shadow">
          {SITE_CONTACT.email ? (
            <ContactItem label="E-mail">
              <a href={`mailto:${SITE_CONTACT.email}`} className="text-[#5E2B7E] font-semibold">
                {SITE_CONTACT.email}
              </a>
            </ContactItem>
          ) : null}
          {SITE_CONTACT.whatsapp ? (
            <ContactItem label="WhatsApp">
              {whatsappHref ? (
                <a href={whatsappHref} className="text-[#5E2B7E] font-semibold">
                  {SITE_CONTACT.whatsapp}
                </a>
              ) : (
                SITE_CONTACT.whatsapp
              )}
            </ContactItem>
          ) : null}
          {SITE_CONTACT.legalName ? (
            <ContactItem label="Razão social">{SITE_CONTACT.legalName}</ContactItem>
          ) : null}
          {SITE_CONTACT.cnpj ? <ContactItem label="CNPJ">{SITE_CONTACT.cnpj}</ContactItem> : null}
        </dl>
      ) : (
        <p className="bg-white rounded-3xl border border-[#E3D6EC] p-6 text-[#66547A] leading-relaxed card-shadow">
          Os dados de contato da empresa ainda serão publicados nesta página.
        </p>
      )}
    </div>
  )
}

function ContactItem({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <dt className="text-xs font-bold uppercase tracking-wider text-gray-500">{label}</dt>
      <dd className="mt-1 text-[#35124A]">{children}</dd>
    </div>
  )
}
