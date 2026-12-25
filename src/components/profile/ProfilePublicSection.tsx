import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { ProfileSection } from '@/components/profile/ProfileSection'
import { RegistrationFieldError } from '@/components/registration/RegistrationFieldError'

interface ProfilePublicSectionProps {
  displayName: string
  email: string
  bio: string
  avatarPreview: string
  errors: Record<string, string>
  onDisplayNameChange: (value: string) => void
  onBioChange: (value: string) => void
  onAvatarChange: (file: File | null) => void
}

export function ProfilePublicSection({
  displayName,
  email,
  bio,
  avatarPreview,
  errors,
  onDisplayNameChange,
  onBioChange,
  onAvatarChange,
}: ProfilePublicSectionProps) {
  return (
    <ProfileSection
      title="Perfil público"
      description="Esses dados aparecem para a outra parte da reserva. A foto também abre esta tela."
    >
      <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
        <img
          src={avatarPreview}
          alt="Foto do perfil"
          className="h-20 w-20 rounded-full object-cover ring-2 ring-[#FF6F59]/40"
        />
        <div className="w-full">
          <Label htmlFor="avatarFile">Trocar foto</Label>
          <input
            id="avatarFile"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="mt-1 block w-full text-sm text-[#66547A] file:mr-3 file:rounded-xl file:border-0 file:bg-[#EBDDFA] file:px-3 file:py-2 file:text-sm file:font-semibold file:text-[#35124A]"
            onChange={(event) => onAvatarChange(event.target.files?.[0] ?? null)}
          />
          <p className="mt-1 text-xs text-[#66547A]">JPG, PNG ou WEBP, até 5MB.</p>
        </div>
      </div>
      <div>
        <Label htmlFor="displayName">Nome de exibição</Label>
        <Input
          id="displayName"
          value={displayName}
          onChange={(event) => onDisplayNameChange(event.target.value)}
          autoComplete="name"
        />
        <RegistrationFieldError message={errors.displayName} />
      </div>
      <div>
        <Label htmlFor="email">E-mail</Label>
        <Input id="email" value={email} readOnly disabled />
      </div>
      <div>
        <Label htmlFor="bio">Sobre você</Label>
        <Textarea
          id="bio"
          value={bio}
          maxLength={500}
          onChange={(event) => onBioChange(event.target.value)}
        />
        <p className="mt-1 text-xs text-[#66547A]">{bio.trim().length}/500</p>
      </div>
    </ProfileSection>
  )
}
