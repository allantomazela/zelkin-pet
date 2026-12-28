import { useEffect, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { ProfileSection } from '@/components/profile/ProfileSection'

interface ProfessionalProfileSectionProps {
  id: string
  title: string
  description: string
  hint: string
  startHref: string
  startLabel: string
  saveLabel: string
  status?: string
  editor: {
    loading: boolean
    loadError: boolean
    saving: boolean
    started: boolean
    dirty: boolean
    errors: Record<string, string>
    handleSave: () => Promise<void>
  }
  children: ReactNode
}

export function ProfessionalProfileSection(props: ProfessionalProfileSectionProps) {
  const { editor, status } = props
  const locked = status === 'pending_review'
  const approved = status === 'approved'

  useEffect(() => {
    if (editor.loading || window.location.hash !== `#${props.id}`) return
    document.getElementById(props.id)?.scrollIntoView({ block: 'start' })
  }, [editor.loading, props.id])

  return (
    <div id={props.id} className="scroll-mt-32">
      <ProfileSection title={props.title} description={props.description}>
        {editor.loading ? (
          <p className="text-sm text-[#66547A]">Carregando...</p>
        ) : editor.loadError ? (
          <p className="text-sm font-semibold text-[#B3261E]">
            Não foi possível carregar estes dados. Atualize a página para tentar de novo.
          </p>
        ) : !editor.started ? (
          <Link to={props.startHref} className="inline-flex text-sm font-semibold text-[#5E2B7E]">
            {props.startLabel}
          </Link>
        ) : (
          <>
            {locked ? (
              <p className="rounded-2xl bg-[#EBDDFA] px-3 py-2 text-sm text-[#35124A]">
                Este cadastro está em análise. Os dados ficam bloqueados até a conferência.
              </p>
            ) : status === 'rejected' ? (
              <p className="rounded-2xl bg-[#FDECEC] px-3 py-2 text-sm text-[#B3261E]">
                O cadastro foi recusado. Corrija os dados e envie novamente.
              </p>
            ) : (
              <p className="text-xs leading-relaxed text-[#66547A]">{props.hint}</p>
            )}
            <fieldset disabled={locked || editor.saving} className="space-y-6 disabled:opacity-80">
              {props.children}
            </fieldset>
            {editor.errors.submit ? (
              <p className="text-sm font-semibold text-[#B3261E]">{editor.errors.submit}</p>
            ) : null}
            {locked ? null : (
              <Button
                type="button"
                onClick={() => void editor.handleSave()}
                disabled={editor.saving || (approved && !editor.dirty)}
                className="h-11 w-full bg-[#FF6F59] font-bold text-[#35124A] hover:bg-[#F75A42] sm:w-auto"
              >
                {editor.saving ? 'Salvando...' : approved ? props.saveLabel : 'Salvar e enviar cadastro'}
              </Button>
            )}
          </>
        )}
      </ProfileSection>
    </div>
  )
}
