import { redirect } from "next/navigation"
import { headers } from "next/headers"
import { auth } from "@/lib/auth"
import { getAllReports } from "@/app/actions/reports"
import { AdminHeader } from "@/components/admin-header"
import { AdminOcorrenciasClient } from "@/components/admin-ocorrencias-client"

export default async function AdminOcorrenciasPage() {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session?.user) redirect("/sign-in")
  if (session.user.email !== process.env.ADMIN_EMAIL) redirect("/dashboard")

  const reports = await getAllReports()

  return (
    <div className="min-h-svh bg-background">
      <AdminHeader name={session.user.name} email={session.user.email} />
      <main className="mx-auto w-full max-w-6xl px-4 py-8">
        <div className="mb-6">
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">Gerenciar Ocorrências</h1>
          <p className="text-muted-foreground">{reports.length} ocorrência{reports.length !== 1 ? "s" : ""} no total.</p>
        </div>
        <AdminOcorrenciasClient reports={reports} />
      </main>
    </div>
  )
}
