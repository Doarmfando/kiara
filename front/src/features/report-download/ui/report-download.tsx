// Boton "Descargar reporte" que abre el dialogo; cada apertura parte de los valores por defecto.
import { Download } from 'lucide-react'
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
        <Button variant="outline" className="h-11 md:h-8">
          <Download aria-hidden="true" />{t.report.open}
        </Button>
      </DialogTrigger>
      <DialogContent className="flex max-h-[calc(100dvh-2rem)] flex-col gap-0 overflow-hidden p-0 sm:max-w-[35rem]">
        <DialogHeader className="shrink-0 border-b px-4 pt-5 pb-4 pr-14 sm:px-6 sm:pr-16">
          <DialogTitle className="flex items-center gap-2 text-lg"><Download aria-hidden="true" className="size-4 text-primary" />{t.report.title}</DialogTitle>
          <DialogDescription>{t.report.description}</DialogDescription>
        </DialogHeader>
        {open && <ReportForm onDone={() => setOpen(false)} />}
      </DialogContent>
    </Dialog>
  )
}
