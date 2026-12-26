import { Link } from 'react-router-dom'
import { Instagram } from 'lucide-react'
import { BrandLogo } from '@/components/brand/BrandLogo'
import { getWhatsAppHref, hasSiteContactDetails, SITE_CONTACT } from '@/lib/siteContact'

export function SiteFooter() {
  const whatsappHref = getWhatsAppHref(SITE_CONTACT.whatsapp)

  return (
    <footer className="mt-12 border-t border-gray-200 bg-white pt-12 pb-[max(3rem,calc(1.5rem+env(safe-area-inset-bottom)))] md:mt-20 md:pt-16">
      <div className="mx-auto max-w-[1200px] px-4">
        <div className="mb-10 grid grid-cols-1 gap-10 sm:grid-cols-2 lg:mb-14 lg:grid-cols-4">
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
                <Link to="/veterinarios" className="hover:text-[#FF6F59] transition-colors">
                  Veterinários parceiros
                </Link>
              </li>
              <li>
                <Link to="/seja-veterinario" className="hover:text-[#FF6F59] transition-colors">
                  Cadastro gratuito de veterinário
                </Link>
              </li>
              <li>
                <Link to="/dog-walkers" className="hover:text-[#FF6F59] transition-colors">
                  Dog walkers parceiros
                </Link>
              </li>
              <li>
                <Link to="/seja-dog-walker" className="hover:text-[#FF6F59] transition-colors">
                  Cadastro de dog walker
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

        <div className="flex flex-col items-center justify-between gap-3 border-t border-gray-100 pt-8 text-center text-xs text-gray-500 sm:flex-row sm:text-left">
          <p>© {new Date().getFullYear()} Zelkin Pet. Todos os direitos reservados.</p>
          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1">
            <span>Feito com 💚 para quem ama animais</span>
            <span className="hidden sm:inline">•</span>
            <span className="font-semibold text-[#35124A]">Pet-friendly</span>
          </div>
        </div>
      </div>
    </footer>
  )
}
