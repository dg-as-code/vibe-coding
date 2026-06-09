import { redirect } from "next/navigation"
import { headers } from "next/headers"
import Link from "next/link"
import { auth } from "@/lib/auth"
import { getReports } from "@/app/actions/reports"
import { AppHeader } from "@/components/app-header"
import { ReportCard } from "@/components/report-card"
import { Button } from "@/components/ui/button"
import { STATUSES } from "@/lib/reports-meta"
import { Plus, Inbox, Map, BarChart3 } from "lucide-react"

export default async function DashboardPage() {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session?.user) redirect("/sign-in")

  const reports = await getReports()

  const counts = {
    total: reports.length,
    recebida: reports.filter((r) => r.status === "recebida").length,
    analise: reports.filter((r) => r.status === "analise").length,
    andamento: reports.filter((r) => r.status === "andamento").length,
    resolvida: reports.filter((r) => r.status === "resolvida").length,
  }

  const firstName = session.user.name.split(" ")[0]

  const summary = [
    { label: "Total", value: counts.total, key: "total" },
    ...STATUSES.map((s) => ({
      label: s.label,
      value: counts[s.id as keyof typeof counts] as number,
      key: s.id,
    })),
  ]

  return (
    <div className="min-h-svh bg-background">
      <AppHeader name={session.user.name} email={session.user.email} />

      <main className="mx-auto w-full max-w-5xl px-4 py-8">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            Olá, {firstName}
          </h1>
          <p className="text-muted-foreground">
            Acompanhe as ocorrências que você registrou no bairro.
          </p>
        </div>

        {/* Summary cards */}
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {summary.map((item) => (
            <div
              key={item.key}
              className="rounded-xl border border-border bg-card p-4"
            >
              <p className="text-2xl font-semibold text-foreground">
                {item.value}
              </p>
              <p className="text-sm text-muted-foreground">{item.label}</p>
            </div>
          ))}
        </div>

        {/* Quick actions */}
        <div className="mt-6 flex flex-wrap gap-3">
          <Button asChild variant="outline" size="sm">
            <Link href="/mapa">
              <Map className="size-4" />
              Mapa comunitário
            </Link>
          </Button>
          <Button asChild variant="outline" size="sm">
            <Link href="/estatisticas">
              <BarChart3 className="size-4" />
              Estatísticas
            </Link>
          </Button>
        </div>

        {/* List */}
        <div className="mt-8 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-foreground">
            Minhas ocorrências
          </h2>
          <Button asChild size="sm">
            <Link href="/nova-ocorrencia">
              <Plus className="size-4" />
              Nova
            </Link>
          </Button>
        </div>

        {reports.length === 0 ? (
          <div className="mt-6 flex flex-col items-center gap-4 rounded-xl border border-dashed border-border bg-card px-6 py-16 text-center">
            <div className="flex size-14 items-center justify-center rounded-full bg-secondary text-primary">
              <Inbox className="size-7" />
            </div>
            <div>
              <h3 className="font-semibold text-foreground">
                Nenhuma ocorrência ainda
              </h3>
              <p className="mt-1 text-sm text-muted-foreground">
                Registre o primeiro problema que você observou na Iputinga.
              </p>
            </div>
            <Button asChild>
              <Link href="/nova-ocorrencia">
                <Plus className="size-4" />
                Registrar ocorrência
              </Link>
            </Button>
          </div>
        ) : (
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            {reports.map((report) => (
              <Link key={report.id} href={`/ocorrencia/${report.id}`} className="block">
                <ReportCard report={report} />
              </Link>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
