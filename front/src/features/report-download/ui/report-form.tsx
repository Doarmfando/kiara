// Contenido del dialogo del reporte: fechas o "Todo", anuladas, columnas y resumen (SPEC-16).
import { Download } from 'lucide-react'
import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { toast } from 'sonner'
import { api, errorMessage, withQuery } from '@/shared/api'
import { t } from '@/shared/i18n'
import { formatShortDate, monthBounds, todayLima } from '@/shared/lib/dates'
import { Button } from '@/shared/ui/button'
import { Checkbox } from '@/shared/ui/checkbox'
import { FormField, fieldA11y } from '@/shared/ui/form-field'
import { Input } from '@/shared/ui/input'
import { Label } from '@/shared/ui/label'
import { LoadingBlock } from '@/shared/ui/page-state'

type Column = { key: string; label: string; default: boolean }

export function ReportForm({ onDone }: { onDone: () => void }) {
  const columns = useQuery({
    queryKey: ['report-columns'],
    queryFn: () => api.get<Column[]>('/reports/columns'),
    staleTime: Infinity,
  })
  const month = monthBounds(todayLima())
  const [mode, setMode] = useState<'range' | 'all'>('range')
  const [from, setFrom] = useState(month.from)
  const [to, setTo] = useState(month.to)
  const [includeCancelled, setIncludeCancelled] = useState(false)
  const [selected, setSelected] = useState<string[] | null>(null)
  const [downloading, setDownloading] = useState(false)

  const all = columns.data ?? []
  const defaults = all.filter((c) => c.default).map((c) => c.key)
  const chosen = all.map((c) => c.key).filter((key) => (selected ?? defaults).includes(key))
  const rangeError =
    mode === 'range' && (!from || !to) ? t.report.rangeRequired : mode === 'range' && from > to ? t.report.rangeInvalid : undefined
  const range = mode === 'all' ? t.report.summaryAll : t.report.summaryRange(formatShortDate(from), formatShortDate(to))

  const toggle = (key: string, checked: boolean) =>
    setSelected(checked ? [...chosen, key] : chosen.filter((k) => k !== key))

  const download = async () => {
    if (rangeError || chosen.length === 0) return
    setDownloading(true)
    try {
      const path = withQuery('/reports/reservations.xlsx', {
        date_from: mode === 'range' ? from : undefined,
        date_to: mode === 'range' ? to : undefined,
        include_cancelled: includeCancelled,
        columns: chosen.join(','),
      })
      await api.download(path, 'reservas.xlsx')
      toast.success(t.report.done)
      onDone()
    } catch (error) {
      toast.error(errorMessage(error))
    } finally {
      setDownloading(false)
    }
  }

  return (
    <div className="flex min-h-0 flex-col">
      <div className="flex min-h-0 flex-col gap-4 overflow-y-auto px-4 pt-4 pb-5 sm:px-6">
        <fieldset className="flex flex-col gap-3">
          <legend className="mb-2 text-sm font-semibold">{t.report.period}</legend>
          <div className="flex flex-wrap gap-4">
            {(['range', 'all'] as const).map((value) => (
              <label key={value} className="flex min-h-11 md:min-h-8 cursor-pointer items-center gap-2 rounded-lg px-2 text-sm hover:bg-accent">
                <input
                  type="radio"
                  name="report-mode"
                  className="size-4 cursor-pointer accent-primary disabled:cursor-not-allowed"
                  checked={mode === value}
                  onChange={() => setMode(value)}
                />
                {value === 'range' ? t.report.range : t.report.all}
              </label>
            ))}
          </div>
          {mode === 'range' && (
            <div className="grid gap-3 sm:grid-cols-2">
              <FormField id="report-from" label={t.report.from} error={rangeError}>
                <Input {...fieldA11y('report-from', rangeError)} type="date" className="h-11 md:h-8" value={from} onChange={(e) => setFrom(e.target.value)} />
              </FormField>
              <FormField id="report-to" label={t.report.to}>
                <Input id="report-to" type="date" className="h-11 md:h-8" value={to} onChange={(e) => setTo(e.target.value)} />
              </FormField>
            </div>
          )}
          <div className="flex min-h-11 md:min-h-8 items-center gap-2 rounded-lg px-2 text-sm hover:bg-accent">
            <Checkbox
              id="report-cancelled"
              checked={includeCancelled}
              onCheckedChange={(value) => setIncludeCancelled(value === true)}
            />
            <Label htmlFor="report-cancelled" className="cursor-pointer">{t.report.includeCancelled}</Label>
          </div>
          {includeCancelled && <p className="text-sm text-muted-foreground">{t.report.cancelledHint}</p>}
        </fieldset>

        <fieldset className="flex flex-col gap-2 border-t pt-3">
          <legend className="mb-1 text-sm font-semibold">{t.report.columns}</legend>
          <div className="flex flex-wrap gap-2">
            <Button type="button" variant="link" className="h-11 md:h-8 px-0" disabled={columns.isPending || columns.isError} onClick={() => setSelected(all.map((c) => c.key))}>
              {t.report.checkAll}
            </Button>
            <Button type="button" variant="link" className="h-11 md:h-8 px-2" disabled={columns.isPending || columns.isError} onClick={() => setSelected(null)}>
              {t.report.reset}
            </Button>
          </div>
          {columns.isPending ? (
            <LoadingBlock rows={3} />
          ) : columns.isError ? (
            <div role="alert" className="flex flex-wrap items-center gap-2 text-sm font-medium text-warning">
              {t.report.columnsError}
              <Button type="button" variant="outline" className="h-11 md:h-8" onClick={() => void columns.refetch()}>{t.system.retry}</Button>
            </div>
          ) : (
            <div className="grid gap-x-4 sm:grid-cols-2">
              {all.map((column) => (
                <div key={column.key} className="flex min-h-11 md:min-h-8 items-center gap-2 rounded-lg px-2 text-sm hover:bg-accent">
                  <Checkbox
                    id={`column-${column.key}`}
                    checked={chosen.includes(column.key)}
                    onCheckedChange={(value) => toggle(column.key, value === true)}
                  />
                  <Label htmlFor={`column-${column.key}`} className="cursor-pointer">{column.label}</Label>
                </div>
              ))}
            </div>
          )}
          {!columns.isPending && !columns.isError && chosen.length === 0 && (
            <p className="text-sm text-destructive">{t.report.noColumns}</p>
          )}
        </fieldset>
      </div>
      <div className="grid shrink-0 gap-3 border-t bg-card px-4 py-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center sm:px-6">
        <div className="min-w-0 text-xs text-muted-foreground" aria-live="polite">
          <p className="mb-0.5 text-sm font-semibold text-foreground">{t.report.selected(chosen.length)}</p>
          {!rangeError && !columns.isError && <p>{t.report.summary(range, includeCancelled)}</p>}
        </div>
        <Button type="button" className="h-11 md:h-8" disabled={downloading || columns.isError || chosen.length === 0 || Boolean(rangeError)} onClick={download}>
          <Download aria-hidden="true" />{downloading ? t.report.downloading : t.report.download}
        </Button>
      </div>
    </div>
  )
}
