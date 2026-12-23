export function RegistrationFieldError({ message }: { message?: string }) {
  if (!message) return null
  return <p className="mt-1 text-xs font-semibold text-[#B3261E]">{message}</p>
}
