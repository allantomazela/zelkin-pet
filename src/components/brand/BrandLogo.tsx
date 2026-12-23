interface BrandLogoProps {
  variant?: 'horizontal' | 'vertical' | 'symbol'
  tone?: 'color' | 'dark'
  className?: string
}

export function BrandLogo({
  variant = 'horizontal',
  tone = 'color',
  className = '',
}: BrandLogoProps) {
  const src =
    variant === 'symbol'
      ? tone === 'dark'
        ? '/brand/logo/simbolo-fundo-escuro.svg'
        : '/brand/logo/simbolo-colorido.svg'
      : variant === 'vertical'
        ? '/brand/logo/zelkin-pet-vertical-colorido.svg'
        : tone === 'dark'
          ? '/brand/logo/zelkin-pet-horizontal-fundo-escuro.svg'
          : '/brand/logo/zelkin-pet-horizontal-colorido.svg'

  const sizeClass =
    variant === 'symbol'
      ? 'h-10 w-10'
      : variant === 'vertical'
        ? 'h-24 w-auto'
        : 'h-8 w-auto max-w-[128px] sm:h-10 sm:max-w-[180px]'

  return (
    <img
      src={src}
      alt="Zelkin Pet"
      className={`${sizeClass} object-contain object-left ${className}`.trim()}
    />
  )
}
