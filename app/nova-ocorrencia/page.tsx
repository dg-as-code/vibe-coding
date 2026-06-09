import { redirect } from "next/navigation"
import { headers } from "next/headers"
import Link from "next/link"
import { auth } from "@/lib/auth"
import { AppHeader } from "@/components/app-header"
import { NewReportForm } from "@/components/new-report-form"
import { ArrowLeft } from "lucide-react"

export default async function NewReportPage() {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session?.user) redirect("/sign-in")

  return (
    <div className="min-h-svh bg-background">
      <AppHeader name={session.user.name} email={session.user.email} />

      <main className="mx-auto w-full max-w-2xl px-4 py-8">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="size-4" />
          Voltar ao painel
        </Link>

        <div className="mb-6 mt-4 flex flex-col gap-1">
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            Nova ocorrência
          </h1>
          <p className="text-muted-foreground">
            Registre um problema urbano para que ele seja acompanhado e resolvido.
          </p>
        </div>

        <NewReportForm />
      </main>
    </div>
  )
}
