// "Anular pago" con motivo. Solo se muestra a superadmin y administrador; decide el backend.
import { toast } from 'sonner'
import { errorMessage } from '@/shared/api'
import { t } from '@/shared/i18n'
import { Button } from '@/shared/ui/button'
import { ReasonDialog } from '@/shared/ui/reason-dialog'
import { useVoidPayment } from '../api/mutations'

type Props = { reservationId: number; paymentId: number; target: string }

export function VoidPayment({ reservationId, paymentId, target }: Props) {
  const voidPayment = useVoidPayment(reservationId)
  return (
    <ReasonDialog
      trigger={
        <Button variant="ghost" className="h-11 md:h-8 text-destructive not-disabled:hover:text-destructive">
          {t.payment.void}
        </Button>
      }
      title={t.payment.voidTitle}
      text={t.payment.voidText}
      target={target}
      confirm={t.payment.voidConfirm}
      pending={voidPayment.isPending}
      onConfirm={async (reason, close) => {
        try {
          await voidPayment.mutateAsync({ paymentId, reason })
          close()
          toast.success(t.payment.voidDone)
        } catch (error) {
          toast.error(errorMessage(error))
        }
      }}
    />
  )
}
