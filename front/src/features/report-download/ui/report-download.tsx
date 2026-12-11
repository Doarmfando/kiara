// Boton "Descargar reporte" que abre el dialogo; cada apertura parte de los valores por defecto.
import { useState } from 'react'
import { t } from '@/shared/i18n'
import { Button } from '@/shared/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/shared/ui/dialog'
import { ReportForm } from './report-form'

export function ReportDownload() {
  const [open, setOpen] = useState(false)
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" className="h-11 md:h-9">
          {t.report.open}
        </Button>
      </DialogTrigger>
      <DialogContent className="flex max-h-[90dvh] flex-col sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{t.report.title}</DialogTitle>
          <DialogDescription>{t.report.description}</DialogDescription>
        </DialogHeader>
        {open && <ReportForm onDone={() => setOpen(false)} />}
      </DialogContent>
    </Dialog>
  )
}
