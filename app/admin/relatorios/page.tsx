import { redirect } from "next/navigation"
import { headers } from "next/headers"
import { auth } from "@/lib/auth"
import { getAllReports, getStats } from "@/app/actions/reports"
import { AdminHeader } from "@/components/admin-header"
import { AdminRelatoriosClient } from "@/components/admin-relatorios-client"

export default async function AdminRelatoriosPage() {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session?.user) redirect("/sign-in")
  if (session.user.email !== process.env.ADMIN_EMAIL) redirect("/dashboard")

  const [reports, stats] = await Promise.all([getAllReports(), getStats()])

  return (
    <div className="min-h-svh bg-background">
      <AdminHeader name={session.user.name} email={session.user.email} />
      <main className="mx-auto w-full max-w-5xl px-4 py-8">
        <div className="mb-6">
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">Relatórios</h1>
          <p className="text-muted-foreground">Exporte dados e analise as ocorrências da Iputinga.</p>
        </div>
        <AdminRelatoriosClient reports={reports} stats={stats} />
      </main>
    </div>
  )
}
