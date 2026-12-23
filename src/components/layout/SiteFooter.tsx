import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { Facebook, Instagram, Twitter } from 'lucide-react'
import { BrandLogo } from '@/components/brand/BrandLogo'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useToast } from '@/hooks/use-toast'

export function SiteFooter() {
  const { toast } = useToast()
  const [newsletterEmail, setNewsletterEmail] = useState('')

  const handleNewsletterSubmit = (event: FormEvent) => {
    event.preventDefault()
    if (!newsletterEmail || !newsletterEmail.includes('@')) {
      toast({
        title: 'E-mail inválido',
        description: 'Por favor, digite um endereço de e-mail válido.',
        variant: 'destructive',
      })
      return
    }
    toast({
      title: 'Lista de novidades ainda não está aberta',
      description: 'Quando o envio de e-mails estiver ativo, este cadastro passará a funcionar.',
    })
    setNewsletterEmail('')
  }

  return (
    <footer className="bg-white border-t border-gray-200 mt-20 pt-16 pb-12">
      <div className="max-w-[1200px] mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 mb-14">
          <div className="lg:col-span-2 space-y-4">
            <Link to="/" className="inline-flex items-center">
              <BrandLogo />
            </Link>
            <p className="text-[#66547A] text-sm leading-relaxed max-w-sm">
              Conectamos tutores apaixonados a anfitriões certificados, com proteção de segurança,
              diário de bordo com fotos e suporte 24h para que seu melhor amigo se sinta em casa.
            </p>
            <div className="flex items-center gap-3 pt-2">
              <a
                href="#"
                aria-label="Instagram"
                className="w-9 h-9 rounded-full bg-gray-100 hover:bg-[#EBDDFA] hover:text-[#35124A] text-gray-600 flex items-center justify-center transition-colors"
              >
                <Instagram className="w-4 h-4" />
              </a>
              <a
                href="#"
                aria-label="Facebook"
                className="w-9 h-9 rounded-full bg-gray-100 hover:bg-[#EBDDFA] hover:text-[#35124A] text-gray-600 flex items-center justify-center transition-colors"
              >
                <Facebook className="w-4 h-4" />
              </a>
              <a
                href="#"
                aria-label="Twitter"
                className="w-9 h-9 rounded-full bg-gray-100 hover:bg-[#EBDDFA] hover:text-[#35124A] text-gray-600 flex items-center justify-center transition-colors"
              >
                <Twitter className="w-4 h-4" />
              </a>
            </div>
          </div>

          <div>
            <h4 className="text-sm font-bold text-gray-900 mb-4 tracking-wide">Institucional</h4>
            <ul className="space-y-2.5 text-sm text-[#66547A]">
              <li>
                <Link to="/" className="hover:text-[#FF6F59] transition-colors">
                  Sobre o Zelkin Pet
                </Link>
              </li>
              <li>
                <Link to="/host" className="hover:text-[#FF6F59] transition-colors">
                  Como ser um Anfitrião
                </Link>
              </li>
              <li>
                <a href="#como-funciona" className="hover:text-[#FF6F59] transition-colors">
                  Como funciona
                </a>
              </li>
              <li>
                <Link to="/reviews" className="hover:text-[#FF6F59] transition-colors">
                  Avaliações Verificadas
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-bold text-gray-900 mb-4 tracking-wide">Ajuda & Segurança</h4>
            <ul className="space-y-2.5 text-sm text-[#66547A]">
              <li>
                <a href="#" className="hover:text-[#FF6F59] transition-colors">
                  Central de Ajuda 24h
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-[#FF6F59] transition-colors">
                  Garantia Veterinária
                </a>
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

          <div>
            <h4 className="text-sm font-bold text-gray-900 mb-2 tracking-wide">Dicas & Novidades</h4>
            <p className="text-xs text-[#66547A] mb-3">
              Receba guias de cuidados, novos anfitriões e cupons pet-friendly.
            </p>
            <form onSubmit={handleNewsletterSubmit} className="space-y-2">
              <Input
                type="email"
                placeholder="Seu melhor e-mail"
                value={newsletterEmail}
                onChange={(event) => setNewsletterEmail(event.target.value)}
                className="rounded-xl border-gray-200 text-sm focus-visible:ring-[#FF6F59]"
              />
              <Button
                type="submit"
                className="w-full bg-[#FF6F59] hover:bg-[#F75A42] text-[#35124A] font-bold rounded-xl text-sm btn-hover-effect"
              >
                Inscrever-se
              </Button>
            </form>
          </div>
        </div>

        <div className="pt-8 border-t border-gray-100 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-gray-500">
          <p>© {new Date().getFullYear()} Zelkin Pet. Todos os direitos reservados.</p>
          <div className="flex items-center gap-4">
            <span>Feito com 💚 para quem ama animais</span>
            <span>•</span>
            <span className="text-[#35124A] font-semibold">100% Pet-friendly</span>
          </div>
        </div>
      </div>
    </footer>
  )
}
