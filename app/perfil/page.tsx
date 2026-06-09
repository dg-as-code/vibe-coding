import { redirect } from "next/navigation"
import { headers } from "next/headers"
import { auth } from "@/lib/auth"
import { AppHeader } from "@/components/app-header"
import { ProfileForm } from "@/components/profile-form"

export default async function PerfilPage() {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session?.user) redirect("/sign-in")

  return (
    <div className="min-h-svh bg-background">
      <AppHeader name={session.user.name} email={session.user.email} />
      <main className="mx-auto w-full max-w-2xl px-4 py-8">
        <div className="mb-6 flex flex-col gap-1">
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">Meu perfil</h1>
          <p className="text-muted-foreground">Gerencie suas informações e preferências de conta.</p>
        </div>
        <ProfileForm user={{ name: session.user.name, email: session.user.email }} />
      </main>
    </div>
  )
}
