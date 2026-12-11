// Pantalla de inicio de sesion: formulario centrado, una columna (SPEC-12).
import { LoginForm } from '@/features/auth'
import { t } from '@/shared/i18n'

export function LoginPage() {
  return (
    <main className="flex min-h-dvh items-center justify-center px-4 py-10">
      <div className="flex w-full max-w-sm flex-col gap-8">
        <div className="flex flex-col gap-1">
          <p className="text-sm text-muted-foreground">{t.nav.appName}</p>
          <h1 className="text-2xl font-semibold">{t.auth.title}</h1>
        </div>
        <LoginForm />
      </div>
    </main>
  )
}
