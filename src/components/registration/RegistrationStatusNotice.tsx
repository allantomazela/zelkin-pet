import { Link } from 'react-router-dom'
import { describeRegistrationFlags } from '@/lib/registrationFlags'

interface RegistrationStatusNoticeProps {
  title: string
  description: string
  flags?: string[]
  actionHref?: string
  actionLabel?: string
}

export function RegistrationStatusNotice({
  title,
  description,
  flags = [],
  actionHref = '/',
  actionLabel = 'Voltar para explorar',
}: RegistrationStatusNoticeProps) {
  return (
    <div className="mx-auto max-w-xl px-4 py-10 sm:py-16">
      <div className="space-y-4 rounded-3xl border border-[#E3D6EC] bg-white p-6 card-shadow sm:p-8">
        <h1 className="text-2xl text-[#35124A]">{title}</h1>
        <p className="text-sm leading-relaxed text-[#66547A]">{description}</p>
        {flags.length > 0 ? (
          <ul className="list-disc space-y-1 pl-5 text-sm text-[#66547A]">
            {describeRegistrationFlags(flags).map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        ) : null}
        <Link to={actionHref} className="inline-flex text-sm font-semibold text-[#5E2B7E]">
          {actionLabel}
        </Link>
      </div>
    </div>
  )
}
