// "Cambiar contrasena" de un usuario (SPEC-15). La contrasena no se guarda en el navegador.
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { z } from 'zod'
import { errorMessage } from '@/shared/api'
import { t } from '@/shared/i18n'
import { Button } from '@/shared/ui/button'
import { FormField, fieldA11y } from '@/shared/ui/form-field'
import { Input } from '@/shared/ui/input'
import { useSetPassword } from '../api/mutations'

const schema = z.object({ password: z.string().min(8, t.user.passwordShort).max(200) })

export function PasswordForm({ userId }: { userId: number }) {
  const setPassword = useSetPassword(userId)
  const form = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: { password: '' },
  })
  const error = form.formState.errors.password?.message

  const submit = form.handleSubmit((values) =>
    setPassword.mutate(values.password, {
      onSuccess: () => {
        form.reset()
        toast.success(t.user.passwordChanged)
      },
      onError: (failure) => toast.error(errorMessage(failure)),
    }),
  )

  return (
    <form onSubmit={submit} noValidate className="field-section flex flex-col gap-4">
      <h2 className="text-base font-semibold">{t.user.changePassword}</h2>
      <FormField id="new-password" label={t.user.newPassword} error={error} hint={t.user.passwordHint}>
        <Input
          {...fieldA11y('new-password', error, t.user.passwordHint)}
          type="password"
          autoComplete="new-password"
          className="h-11 md:h-8"
          {...form.register('password')}
        />
      </FormField>
      <Button type="submit" variant="outline" className="h-11 md:h-8 md:self-start" disabled={setPassword.isPending}>
        {setPassword.isPending ? t.user.saving : t.user.changePassword}
      </Button>
    </form>
  )
}
