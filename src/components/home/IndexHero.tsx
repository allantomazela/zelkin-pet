import { SearchBar } from '@/components/SearchBar'

export function IndexHero() {
  return (
    <section className="relative overflow-clip bg-gradient-to-b from-[#EBDDFA] via-[#FAF5FC] to-[#FAF5FC] pt-12 pb-24 md:pt-16 md:pb-28">
      <div className="pointer-events-none absolute top-10 left-1/2 h-[700px] w-[min(700px,100vw)] -translate-x-1/2 rounded-full bg-[#FF6F59]/10 blur-3xl" />
      <div className="pointer-events-none absolute -top-24 right-0 h-96 w-96 max-w-full rounded-full bg-[#35124A]/10 blur-2xl" />

      <div className="relative z-10 max-w-[1200px] mx-auto px-4 text-center">
        <div className="mx-auto mb-6 inline-flex max-w-full items-center gap-2 rounded-full border border-[#FF6F59]/20 bg-white/90 px-3 py-1.5 shadow-sm backdrop-blur-md animate-fade-in sm:px-4">
          <span className="flex h-2 w-2 shrink-0 rounded-full bg-[#FF6F59]"></span>
          <span className="text-left text-xs font-bold text-[#35124A] sm:text-center">
            Hospedagem e cuidado para o seu pet, com conversa e diário da estadia
          </span>
        </div>

        <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold text-[#35124A] tracking-tight max-w-3xl mx-auto leading-[1.15] mb-4">
          Encontre o lar perfeito para o seu{' '}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#35124A] via-[#FF6F59] to-[#F75A42]">
            melhor amigo
          </span>
        </h1>
        <p className="text-base sm:text-lg text-[#66547A] max-w-xl mx-auto mb-10 leading-relaxed font-normal">
          Hospedagem familiar, daycare e cuidadores, com conversa e diário de fotos da estadia.
        </p>

        <div className="relative z-20">
          <SearchBar />
        </div>
      </div>
    </section>
  )
}
