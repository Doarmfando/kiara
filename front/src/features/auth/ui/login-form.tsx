// Formulario de inicio de sesion: usuario, contrasena y error bajo el formulario (SPEC-12).
import { Eye, EyeOff } from 'lucide-react'
import { useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { z } from 'zod'
import { ApiError, errorMessage } from '@/shared/api'
import { t } from '@/shared/i18n'
import { Button } from '@/shared/ui/button'
import { Input } from '@/shared/ui/input'
import { Label } from '@/shared/ui/label'
import { useLogin } from '../api/auth-mutations'

const schema = z.object({
  username: z.string().trim().min(1, t.auth.usernameRequired),
  password: z.string().min(1, t.auth.passwordRequired),
})

type FormValues = z.infer<typeof schema>

// La redireccion tras el login la hace el guard de /login al ver la sesion (app/router).
type Props = { onSuccess?: () => void }

export function LoginForm({ onSuccess }: Props) {
  const [showPassword, setShowPassword] = useState(false)
  const login = useLogin()
  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { username: '', password: '' },
  })
  const { errors } = form.formState

  const submit = form.handleSubmit((values) => {
    login.mutate(values, {
      onSuccess: () => onSuccess?.(),
      onError: (error) => {
        if (error instanceof ApiError && error.code === 'INVALID_CREDENTIALS') {
          form.setError('root', { message: errorMessage(error) })
          form.resetField('password')
          return
        }
        toast.error(errorMessage(error))
      },
    })
  })

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <Label htmlFor="username">{t.auth.username}</Label>
        <Input
          id="username"
          autoComplete="username"
          autoCapitalize="none"
          className="h-11 md:h-8"
          aria-invalid={errors.username ? true : undefined}
          aria-describedby={errors.username ? 'username-error' : undefined}
          {...form.register('username')}
        />
        {errors.username && (
          <p id="username-error" className="text-sm text-destructive">
            {errors.username.message}
          </p>
        )}
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="password">{t.auth.password}</Label>
        <div className="relative">
          <Input
          id="password"
          type={showPassword ? "text" : "password"}
          autoComplete="current-password"
          className="h-11 md:h-8 pr-12"
          aria-invalid={errors.password ? true : undefined}
          aria-describedby={errors.password ? 'password-error' : undefined}
          {...form.register('password')}
          />
          <Button
            type="button" variant="ghost" size="icon"
            className="absolute inset-y-0 right-0 size-11 md:size-8 text-muted-foreground"
            aria-label={showPassword ? t.auth.hidePassword : t.auth.showPassword}
            onClick={() => setShowPassword((visible) => !visible)}
          >
            {showPassword ? <EyeOff aria-hidden="true" /> : <Eye aria-hidden="true" />}
          </Button>
        </div>
        {errors.password && (
          <p id="password-error" className="text-sm text-destructive">
            {errors.password.message}
          </p>
        )}
      </div>

      {errors.root && (
        <p role="alert" className="text-sm text-destructive">
          {errors.root.message}
        </p>
      )}

      <Button type="submit" className="h-11 md:h-8 w-full" disabled={login.isPending}>
        {login.isPending ? t.auth.submitting : t.auth.submit}
      </Button>
    </form>
  )
}
