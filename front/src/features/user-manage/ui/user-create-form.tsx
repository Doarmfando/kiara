// Formulario "Nuevo usuario": nombre, usuario, rol y contrasena (SPEC-15).
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { z } from 'zod'
import { ApiError, errorMessage } from '@/shared/api'
import { t } from '@/shared/i18n'
import { Button } from '@/shared/ui/button'
import { FormField, fieldA11y } from '@/shared/ui/form-field'
import { Input } from '@/shared/ui/input'
import { useCreateUser } from '../api/mutations'
import { RoleSelect } from './role-select'

const schema = z.object({
  full_name: z.string().trim().min(2, t.user.nameRequired).max(80),
  username: z.string().trim().toLowerCase().regex(/^[a-z0-9._]{3,30}$/, t.user.usernameInvalid),
  role: z.enum(['superadmin', 'admin', 'staff']),
  password: z.string().min(8, t.user.passwordShort).max(200),
})

type Props = { allowSuperadmin: boolean; onSaved: () => void }

export function UserCreateForm({ allowSuperadmin, onSaved }: Props) {
  const create = useCreateUser()
  const form = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: { full_name: '', username: '', role: 'staff', password: '' },
  })
  const { errors } = form.formState

  const submit = form.handleSubmit((values) =>
    create.mutate(values, {
      onSuccess: () => {
        toast.success(t.user.created)
        onSaved()
      },
      onError: (error) => {
        if (error instanceof ApiError && error.code === 'USERNAME_TAKEN') {
          form.setError('username', { message: errorMessage(error) })
          return
        }
        toast.error(errorMessage(error))
      },
    }),
  )

  return (
    <form onSubmit={submit} noValidate className="field-section flex max-w-xl flex-col gap-4">
      <FormField id="full-name" label={t.user.fullName} error={errors.full_name?.message}>
        <Input {...fieldA11y('full-name', errors.full_name?.message)} className="h-11 md:h-8" {...form.register('full_name')} />
      </FormField>
      <FormField id="username" label={t.user.username} error={errors.username?.message} hint={t.user.usernameHint}>
        <Input
          {...fieldA11y('username', errors.username?.message, t.user.usernameHint)}
          autoCapitalize="none"
          autoComplete="off"
          className="h-11 md:h-8"
          {...form.register('username')}
        />
      </FormField>
      <FormField id="role" label={t.user.role}>
        <RoleSelect id="role" allowSuperadmin={allowSuperadmin} {...form.register('role')} />
      </FormField>
      <FormField id="password" label={t.user.password} error={errors.password?.message} hint={t.user.passwordHint}>
        <Input
          {...fieldA11y('password', errors.password?.message, t.user.passwordHint)}
          type="password"
          autoComplete="new-password"
          className="h-11 md:h-8"
          {...form.register('password')}
        />
      </FormField>
      <Button type="submit" className="h-11 md:h-8 md:self-start" disabled={create.isPending}>
        {create.isPending ? t.user.saving : t.user.save}
      </Button>
    </form>
  )
}
