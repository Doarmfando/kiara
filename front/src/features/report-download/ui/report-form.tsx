// Contenido del dialogo del reporte: fechas o "Todo", anuladas, columnas y resumen (SPEC-16).
import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { toast } from 'sonner'
import { api, errorMessage, withQuery } from '@/shared/api'
import { t } from '@/shared/i18n'
import { formatShortDate, monthBounds, todayLima } from '@/shared/lib/dates'
import { Button } from '@/shared/ui/button'
import { Checkbox } from '@/shared/ui/checkbox'
import { DialogFooter } from '@/shared/ui/dialog'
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
    <div className="flex min-h-0 flex-col gap-5">
      <div className="flex flex-col gap-5 overflow-y-auto">
        <fieldset className="flex flex-col gap-3">
          <legend className="sr-only">{t.report.range}</legend>
          <div className="flex flex-wrap gap-4">
            {(['range', 'all'] as const).map((value) => (
              <label key={value} className="flex min-h-11 items-center gap-2 md:min-h-9">
                <input
                  type="radio"
                  name="report-mode"
                  className="size-4 accent-primary"
                  checked={mode === value}
                  onChange={() => setMode(value)}
                />
                {value === 'range' ? t.report.range : t.report.all}
              </label>
            ))}
          </div>
          {mode === 'range' && (
            <div className="grid gap-3 md:grid-cols-2">
              <FormField id="report-from" label={t.report.from} error={rangeError}>
                <Input {...fieldA11y('report-from', rangeError)} type="date" className="h-11 md:h-9" value={from} onChange={(e) => setFrom(e.target.value)} />
              </FormField>
              <FormField id="report-to" label={t.report.to}>
                <Input id="report-to" type="date" className="h-11 md:h-9" value={to} onChange={(e) => setTo(e.target.value)} />
              </FormField>
            </div>
          )}
          <div className="flex min-h-11 items-center gap-2 md:min-h-9">
            <Checkbox
              id="report-cancelled"
              checked={includeCancelled}
              onCheckedChange={(value) => setIncludeCancelled(value === true)}
            />
            <Label htmlFor="report-cancelled">{t.report.includeCancelled}</Label>
          </div>
          {includeCancelled && <p className="text-sm text-muted-foreground">{t.report.cancelledHint}</p>}
        </fieldset>

        <fieldset className="flex flex-col gap-3">
          <legend className="mb-1 font-medium">{t.report.columns}</legend>
          <div className="flex flex-wrap gap-2">
            <Button type="button" variant="link" className="h-11 px-0 md:h-8" onClick={() => setSelected(all.map((c) => c.key))}>
              {t.report.checkAll}
            </Button>
            <Button type="button" variant="link" className="h-11 px-2 md:h-8" onClick={() => setSelected(null)}>
              {t.report.reset}
            </Button>
          </div>
          {columns.isPending ? (
            <LoadingBlock rows={3} />
          ) : (
            <div className="grid gap-x-4 md:grid-cols-2">
              {all.map((column) => (
                <div key={column.key} className="flex min-h-11 items-center gap-2 md:min-h-9">
                  <Checkbox
                    id={`column-${column.key}`}
                    checked={chosen.includes(column.key)}
                    onCheckedChange={(value) => toggle(column.key, value === true)}
                  />
                  <Label htmlFor={`column-${column.key}`}>{column.label}</Label>
                </div>
              ))}
            </div>
          )}
          {!columns.isPending && chosen.length === 0 && (
            <p className="text-sm text-destructive">{t.report.noColumns}</p>
          )}
        </fieldset>
        <p className="text-sm" aria-live="polite">
          {t.report.summary(range, chosen.length, includeCancelled)}
        </p>
      </div>
      <DialogFooter>
        <Button type="button" className="h-11 md:h-9" disabled={downloading || chosen.length === 0 || Boolean(rangeError)} onClick={download}>
          {downloading ? t.report.downloading : t.report.download}
        </Button>
      </DialogFooter>
    </div>
  )
}
