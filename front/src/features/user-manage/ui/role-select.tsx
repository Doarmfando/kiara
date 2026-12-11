// Selector de rol: "Superadmin" solo aparece para un superadmin (DA-14).
import type { UserRole } from '@/entities/user'
import { t } from '@/shared/i18n'
import { NativeSelect, NativeSelectOption } from '@/shared/ui/native-select'

type Props = React.ComponentProps<typeof NativeSelect> & { allowSuperadmin: boolean }

export function RoleSelect({ allowSuperadmin, ...props }: Props) {
  const roles: UserRole[] = allowSuperadmin ? ['staff', 'admin', 'superadmin'] : ['staff', 'admin']
  return (
    <NativeSelect className="w-full [&_select]:h-11 md:[&_select]:h-9" {...props}>
      {roles.map((role) => (
        <NativeSelectOption key={role} value={role}>
          {t.nav.roles[role]}
        </NativeSelectOption>
      ))}
    </NativeSelect>
  )
}
