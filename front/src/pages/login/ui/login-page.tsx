// Entrada al sistema con la marca principal y la firma tecnológica.
import { useEffect } from 'react'
import { LoginForm } from '@/features/auth'
import { t } from '@/shared/i18n'
import { AtlasSignature } from '@/shared/ui/atlas-signature'
import { BrandLogo } from '@/shared/ui/brand-logo'

export function LoginPage() {
  useEffect(() => {
    document.title = `${t.auth.title} | ${t.nav.appName}`
  }, [])

  return (
    <main className="grid min-h-dvh place-items-center px-4 py-8">
      <div className="w-full max-w-[26rem]">
        <div className="surface border-t-[3px] border-t-primary px-6 py-7 sm:px-8 sm:py-9">
          <div className="mb-7 flex items-center gap-4 border-b pb-6">
            <BrandLogo className="size-[4.25rem] rounded-xl" />
            <div>
              <p className="text-xl font-semibold tracking-tight">{t.nav.brandName}</p>
              <p className="mt-1 text-sm text-muted-foreground">{t.nav.facility}</p>
            </div>
          </div>
          <h1 className="mb-6 text-2xl font-semibold tracking-tight">{t.auth.title}</h1>
          <LoginForm />
        </div>
        <div className="mt-[22px] flex justify-center">
          <AtlasSignature variant="login" />
        </div>
      </div>
    </main>
  )
}
