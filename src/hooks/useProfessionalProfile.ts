import { useEffect, useState } from 'react'
import type { AddressFormValue } from '@/components/registration/AddressFields'
import { useData } from '@/context/DataContext'
import { useToast } from '@/hooks/use-toast'
import { applyCepAddress } from '@/lib/applyCepAddress'
import { hasFormChanges } from '@/lib/professionalProfileForm'
import { describeRegistrationFlags } from '@/lib/registrationFlags'
import {
  loadOwnDocuments,
  loadOwnPrivateProfile,
  type RegistrationSubmitResult,
} from '@/services/registration'

type PrivateRow = NonNullable<Awaited<ReturnType<typeof loadOwnPrivateProfile>>>

interface ProfessionalProfileOptions<T extends AddressFormValue> {
  label: string
  status?: string
  mapForm: (row: PrivateRow) => T
  hasDraft: (row: PrivateRow) => boolean
  validate: (form: T) => Record<string, string>
  save: (form: T, approved: boolean) => Promise<RegistrationSubmitResult>
  extraChanges?: boolean
  onLoaded?: (row: PrivateRow, documents: string[]) => void
  onSaved?: () => void
}

export function useProfessionalProfile<T extends AddressFormValue>(
  options: ProfessionalProfileOptions<T>,
) {
  const { currentUser, refreshUser } = useData()
  const { toast } = useToast()
  const [form, setForm] = useState<T | null>(null)
  const [saved, setSaved] = useState<T | null>(null)
  const [draft, setDraft] = useState(false)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState(false)
  const [saving, setSaving] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const { mapForm, hasDraft, onLoaded } = options

  useEffect(() => {
    let cancelled = false
    Promise.all([loadOwnPrivateProfile(currentUser.id), loadOwnDocuments(currentUser.id)])
      .then(([row, documents]) => {
        if (cancelled || !row) return
        const next = mapForm(row)
        setForm(next)
        setSaved(next)
        setDraft(hasDraft(row))
        onLoaded?.(row, documents.map((item) => item.kind))
      })
      .catch(() => {
        if (!cancelled) setLoadError(true)
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [currentUser.id, mapForm, hasDraft, onLoaded])

  const patch = (changes: Partial<T>) => setForm((current) => (current ? { ...current, ...changes } : current))

  const lookupCep = () => {
    if (!form) return
    void applyCepAddress(form.cep, (found) => patch(found as unknown as Partial<T>))
  }

  const handleSave = async () => {
    if (!form) return
    const nextErrors = options.validate(form)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length) return

    setSaving(true)
    try {
      const result = await options.save(form, options.status === 'approved')
      setSaved(form)
      options.onSaved?.()
      await refreshUser()
      if (result.status === 'incomplete') {
        setErrors({ submit: describeRegistrationFlags(result.flags).join(' ') })
        return
      }
      toast(
        result.status === 'pending_review'
          ? {
              title: `Cadastro de ${options.label} em análise`,
              description: 'A equipe vai conferir os dados antes de publicar o perfil no diretório.',
            }
          : {
              title: `Perfil de ${options.label} atualizado`,
              description: 'As alterações já valem no diretório.',
            },
      )
    } catch (error) {
      toast({
        title: `Não foi possível salvar o perfil de ${options.label}`,
        description: error instanceof Error ? error.message : 'Tente novamente.',
        variant: 'destructive',
      })
    } finally {
      setSaving(false)
    }
  }

  const started = Boolean(options.status && options.status !== 'not_started') || draft
  const dirty = Boolean(form && saved && (hasFormChanges(form, saved) || options.extraChanges))

  return { form, loading, loadError, saving, errors, started, dirty, patch, lookupCep, handleSave }
}
