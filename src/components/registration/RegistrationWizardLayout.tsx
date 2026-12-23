import type { ReactNode } from 'react'
import { Button } from '@/components/ui/button'

interface RegistrationWizardLayoutProps {
  title: string
  description: string
  step: number
  totalSteps: number
  children: ReactNode
  onBack?: () => void
  onNext: () => void
  nextLabel: string
  submitting?: boolean
}

export function RegistrationWizardLayout({
  title,
  description,
  step,
  totalSteps,
  children,
  onBack,
  onNext,
  nextLabel,
  submitting,
}: RegistrationWizardLayoutProps) {
  return (
    <div className="mx-auto max-w-xl px-4 py-10 sm:py-16">
      <div className="space-y-6 rounded-3xl border border-[#E3D6EC] bg-white p-6 card-shadow sm:p-8">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-[#5E2B7E]">
            Etapa {step} de {totalSteps}
          </p>
          <h1 className="mt-2 text-2xl text-[#35124A]">{title}</h1>
          <p className="mt-1 text-sm leading-relaxed text-[#66547A]">{description}</p>
        </div>
        {children}
        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
          {onBack ? (
            <Button type="button" variant="outline" onClick={onBack} disabled={submitting}>
              Voltar
            </Button>
          ) : (
            <span />
          )}
          <Button
            type="button"
            onClick={onNext}
            disabled={submitting}
            className="bg-[#FF6F59] font-bold text-[#35124A] hover:bg-[#F75A42]"
          >
            {submitting ? 'Salvando...' : nextLabel}
          </Button>
        </div>
      </div>
    </div>
  )
}
