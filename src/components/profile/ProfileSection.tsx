import type { ReactNode } from 'react'

interface ProfileSectionProps {
  title: string
  description: string
  children: ReactNode
}

export function ProfileSection({ title, description, children }: ProfileSectionProps) {
  return (
    <section className="space-y-4 rounded-3xl border border-[#E3D6EC] bg-white p-5 card-shadow sm:p-6">
      <div>
        <h2 className="text-xl text-[#35124A]">{title}</h2>
        <p className="mt-1 text-sm leading-relaxed text-[#66547A]">{description}</p>
      </div>
      {children}
    </section>
  )
}
