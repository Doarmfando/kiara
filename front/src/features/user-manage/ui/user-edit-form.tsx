// Editar usuario: nombre, rol y activo. En la propia cuenta, rol y activo no se muestran (SPEC-15).
import { zodResolver } from '@hookform/resolvers/zod'
import { Controller, useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { z } from 'zod'
import type { ManagedUser } from '@/entities/user'
import { errorMessage } from '@/shared/api'
import { t } from '@/shared/i18n'
import { Button } from '@/shared/ui/button'
import { FormField, fieldA11y } from '@/shared/ui/form-field'
import { Input } from '@/shared/ui/input'
import { Label } from '@/shared/ui/label'
import { Switch } from '@/shared/ui/switch'
import { useUpdateUser } from '../api/mutations'
import { RoleSelect } from './role-select'

const schema = z.object({
  full_name: z.string().trim().min(2, t.user.nameRequired).max(80),
  role: z.enum(['superadmin', 'admin', 'staff']),
  is_active: z.boolean(),
})

type Props = { user: ManagedUser; isSelf: boolean; allowSuperadmin: boolean }

export function UserEditForm({ user, isSelf, allowSuperadmin }: Props) {
  const update = useUpdateUser(user.id)
  const form = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    values: { full_name: user.full_name, role: user.role, is_active: user.is_active },
  })
  const error = form.formState.errors.full_name?.message

  const submit = form.handleSubmit((values) =>
    update.mutate(isSelf ? { full_name: values.full_name } : values, {
      onSuccess: () => toast.success(t.user.updated),
      onError: (failure) => toast.error(errorMessage(failure)),
    }),
  )

  return (
    <form onSubmit={submit} noValidate className="field-section flex flex-col gap-4">
      <h2 className="text-base font-semibold">{t.user.profile}</h2>
      <FormField id="full-name" label={t.user.fullName} error={error}>
        <Input {...fieldA11y('full-name', error)} className="h-11 md:h-8" {...form.register('full_name')} />
      </FormField>
      <h2 className="border-t pt-4 text-base font-semibold">{t.user.access}</h2>
      {isSelf ? (
        <p className="text-sm text-muted-foreground">{t.user.selfNotice}</p>
      ) : (
        <>
          <FormField id="role" label={t.user.role}>
            <RoleSelect id="role" allowSuperadmin={allowSuperadmin} {...form.register('role')} />
          </FormField>
          <div className="flex min-h-11 md:min-h-8 items-center gap-3 rounded-lg bg-muted px-3 py-2">
            <Controller
              control={form.control}
              name="is_active"
              render={({ field }) => (
                <Switch id="is-active" checked={field.value} onCheckedChange={field.onChange} />
              )}
            />
            <Label className="min-h-10 cursor-pointer" htmlFor="is-active">{t.user.isActive}</Label>
          </div>
        </>
      )}
      <Button type="submit" className="h-11 md:h-8 md:self-start" disabled={update.isPending}>
        {update.isPending ? t.user.saving : t.user.save}
      </Button>
    </form>
  )
}
