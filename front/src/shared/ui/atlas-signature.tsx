// Firma tecnológica de ATLAS para superficies completas y navegación compacta.
import { t } from '@/shared/i18n'
import { cn } from '@/shared/lib/utils'
import { Tooltip, TooltipContent, TooltipTrigger } from './tooltip'

const atlasUrl = 'https://atlasgo.pro'
const label = t.nav.credit + ' ' + t.nav.provider

const variants = {
  login: { credit: 'text-xs', mark: 'h-6', name: 'text-[15px]' },
  sidebar: { credit: 'text-[11px]', mark: 'h-5', name: 'text-[13px]' },
  compact: { credit: '', mark: 'h-5', name: '' },
}

export function AtlasSignature({ variant }: { variant: keyof typeof variants }) {
  const { credit, mark, name } = variants[variant]
  const compact = variant === 'compact'
  const link = (
    <a
      href={atlasUrl}
      target="_blank"
      rel="noopener noreferrer"
      lang="en"
      aria-label={label}
      className={cn(
        'group/atlas inline-flex shrink-0 items-center justify-center whitespace-nowrap rounded-sm leading-none focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-atlas-focus',
        compact ? 'size-8' : 'min-h-6 gap-2',
      )}
    >
      {!compact && (
        <span className={cn('font-normal text-atlas-credit transition-colors duration-200 group-hover/atlas:text-atlas-focus motion-reduce:transition-none', credit)}>
          {t.nav.credit}
        </span>
      )}
      <span className="inline-flex items-center gap-1.5">
        {/* La máscara encuadra el margen transparente del isotipo original. */}
        <span aria-hidden="true" className={cn(
          "aspect-[2/3] shrink-0 bg-atlas-ink [mask-image:url('/logo-atlas.webp')] [mask-position:center_22%] [mask-repeat:no-repeat] [mask-size:auto_111%] transition-[translate,background-color] duration-200 group-hover/atlas:bg-atlas-ink-hover motion-safe:group-hover/atlas:-translate-y-px motion-reduce:transition-none",
          mark,
        )} />
        {!compact && (
          <span className={cn('-mr-[0.16em] font-bold tracking-[0.16em] text-atlas-ink transition-colors duration-200 group-hover/atlas:text-atlas-ink-hover motion-reduce:transition-none', name)}>
            {t.nav.provider}
          </span>
        )}
      </span>
    </a>
  )

  if (!compact) return link
  return (
    <Tooltip>
      <TooltipTrigger asChild>{link}</TooltipTrigger>
      <TooltipContent side="right" sideOffset={8} className="motion-reduce:animate-none" lang="en">{label}</TooltipContent>
    </Tooltip>
  )
}
