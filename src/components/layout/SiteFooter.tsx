import { Link } from 'react-router-dom'
import { Instagram } from 'lucide-react'
import { BrandLogo } from '@/components/brand/BrandLogo'
import { getWhatsAppHref, hasSiteContactDetails, SITE_CONTACT } from '@/lib/siteContact'

export function SiteFooter() {
  const whatsappHref = getWhatsAppHref(SITE_CONTACT.whatsapp)

  return (
    <footer className="bg-white border-t border-gray-200 mt-20 pt-16 pb-12">
      <div className="max-w-[1200px] mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 mb-14">
          <div className="lg:col-span-2 space-y-4">
            <Link to="/" className="inline-flex items-center">
              <BrandLogo />
            </Link>
            <p className="text-[#66547A] text-sm leading-relaxed max-w-sm">
              Conectamos tutores e anfitriões para hospedagem e daycare, com conversa e diário de
              fotos da estadia.
            </p>
            {SITE_CONTACT.instagramUrl ? (
              <div className="flex items-center gap-3 pt-2">
                <a
                  href={SITE_CONTACT.instagramUrl}
                  aria-label="Instagram"
                  target="_blank"
                  rel="noreferrer"
                  className="w-9 h-9 rounded-full bg-gray-100 hover:bg-[#EBDDFA] hover:text-[#35124A] text-gray-600 flex items-center justify-center transition-colors"
                >
                  <Instagram className="w-4 h-4" />
                </a>
              </div>
            ) : null}
            {hasSiteContactDetails() ? (
              <ul className="text-sm text-[#66547A] space-y-1">
                {SITE_CONTACT.email ? <li>E-mail: {SITE_CONTACT.email}</li> : null}
                {SITE_CONTACT.whatsapp ? (
                  <li>
                    WhatsApp:{' '}
                    {whatsappHref ? (
                      <a href={whatsappHref} className="hover:text-[#FF6F59]">
                        {SITE_CONTACT.whatsapp}
                      </a>
                    ) : (
                      SITE_CONTACT.whatsapp
                    )}
                  </li>
                ) : null}
                {SITE_CONTACT.legalName ? <li>{SITE_CONTACT.legalName}</li> : null}
                {SITE_CONTACT.cnpj ? <li>CNPJ: {SITE_CONTACT.cnpj}</li> : null}
              </ul>
            ) : null}
          </div>

          <div>
            <h4 className="text-sm font-bold text-gray-900 mb-4 tracking-wide">Institucional</h4>
            <ul className="space-y-2.5 text-sm text-[#66547A]">
              <li>
                <Link to="/contato" className="hover:text-[#FF6F59] transition-colors">
                  Sobre o Zelkin Pet
                </Link>
              </li>
              <li>
                <Link to="/seja-anfitriao" className="hover:text-[#FF6F59] transition-colors">
                  Como ser um Anfitrião
                </Link>
              </li>
              <li>
                <Link to="/#como-funciona" className="hover:text-[#FF6F59] transition-colors">
                  Como funciona
                </Link>
              </li>
              <li>
                <Link to="/contato" className="hover:text-[#FF6F59] transition-colors">
                  Contato
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-bold text-gray-900 mb-4 tracking-wide">Ajuda & Segurança</h4>
            <ul className="space-y-2.5 text-sm text-[#66547A]">
              <li>
                <Link to="/contato" className="hover:text-[#FF6F59] transition-colors">
                  Contato
                </Link>
              </li>
              <li>
                <Link to="/termos" className="hover:text-[#FF6F59] transition-colors">
                  Termos de Uso
                </Link>
              </li>
              <li>
                <Link to="/privacidade" className="hover:text-[#FF6F59] transition-colors">
                  Privacidade & Cookies
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-8 border-t border-gray-100 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-gray-500">
          <p>© {new Date().getFullYear()} Zelkin Pet. Todos os direitos reservados.</p>
          <div className="flex items-center gap-4">
            <span>Feito com 💚 para quem ama animais</span>
            <span>•</span>
            <span className="text-[#35124A] font-semibold">Pet-friendly</span>
          </div>
        </div>
      </div>
    </footer>
  )
}
