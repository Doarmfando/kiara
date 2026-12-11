// "Anular pago" con motivo. Solo se muestra a superadmin y administrador; decide el backend.
import { toast } from 'sonner'
import { errorMessage } from '@/shared/api'
import { t } from '@/shared/i18n'
import { Button } from '@/shared/ui/button'
import { ReasonDialog } from '@/shared/ui/reason-dialog'
import { useVoidPayment } from '../api/mutations'

type Props = { reservationId: number; paymentId: number }

export function VoidPayment({ reservationId, paymentId }: Props) {
  const voidPayment = useVoidPayment(reservationId)
  return (
    <ReasonDialog
      trigger={
        <Button variant="outline" className="h-11 md:h-8">
          {t.payment.void}
        </Button>
      }
      title={t.payment.voidTitle}
      text={t.payment.voidText}
      confirm={t.payment.voidConfirm}
      pending={voidPayment.isPending}
      onConfirm={(reason, close) =>
        voidPayment.mutate(
          { paymentId, reason },
          {
            onSuccess: () => {
              close()
              toast.success(t.payment.voidDone)
            },
            onError: (error) => toast.error(errorMessage(error)),
          },
        )
      }
    />
  )
}
