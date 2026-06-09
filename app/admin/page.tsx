import { redirect } from "next/navigation"
import { headers } from "next/headers"
import { auth } from "@/lib/auth"
import { getAllReports, getStats } from "@/app/actions/reports"
import { Card } from "@/components/ui/card"
import { AdminHeader } from "@/components/admin-header"
import { StatusBadge } from "@/components/status-badge"
import { getCategory } from "@/lib/reports-meta"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import {
  BarChart3, CheckCircle2, Clock, AlertTriangle, ClipboardList, Users, FileText, ArrowRight
} from "lucide-react"

export default async function AdminPage() {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session?.user) redirect("/sign-in")
  if (session.user.email !== process.env.ADMIN_EMAIL) redirect("/dashboard")

  const [reports, stats] = await Promise.all([getAllReports(), getStats()])
  const taxaResolucao = stats.total > 0 ? Math.round((stats.resolvidas / stats.total) * 100) : 0
  const recent = reports.slice(0, 5)

  return (
    <div className="min-h-svh bg-background">
      <AdminHeader name={session.user.name} email={session.user.email} />

      <main className="mx-auto w-full max-w-6xl px-4 py-8">
        <div className="mb-6">
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">Painel Administrativo</h1>
          <p className="text-muted-foreground">Visão geral das ocorrências da Iputinga.</p>
        </div>

        {/* KPIs */}
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {[
            { icon: ClipboardList, label: "Total de ocorrências", value: stats.total },
            { icon: AlertTriangle, label: "Pendentes", value: stats.pendentes },
            { icon: CheckCircle2, label: "Resolvidas", value: stats.resolvidas },
            { icon: BarChart3, label: "Taxa de resolução", value: `${taxaResolucao}%` },
          ].map((kpi) => {
            const Icon = kpi.icon
            return (
              <Card key={kpi.label} className="p-5">
                <div className="mb-3 flex size-9 items-center justify-center rounded-lg bg-secondary text-primary">
                  <Icon className="size-5" />
                </div>
                <p className="text-3xl font-bold text-foreground">{kpi.value}</p>
                <p className="mt-1 text-sm text-muted-foreground">{kpi.label}</p>
              </Card>
            )
          })}
        </div>

        {/* Quick nav */}
        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          {[
            { icon: ClipboardList, label: "Gerenciar Ocorrências", desc: "Ver e atualizar todas as ocorrências", href: "/admin/ocorrencias" },
            { icon: FileText, label: "Relatórios", desc: "Exportar dados e gerar relatórios", href: "/admin/relatorios" },
            { icon: Users, label: "Usuários", desc: "Gerenciar cadastros de moradores", href: "/admin/usuarios" },
          ].map((nav) => {
            const Icon = nav.icon
            return (
              <Link key={nav.href} href={nav.href}>
                <Card className="flex flex-col gap-3 p-5 transition-colors hover:border-primary hover:bg-primary/5">
                  <div className="flex size-10 items-center justify-center rounded-lg bg-secondary text-primary">
                    <Icon className="size-5" />
                  </div>
                  <div>
                    <p className="font-semibold text-foreground">{nav.label}</p>
                    <p className="text-sm text-muted-foreground">{nav.desc}</p>
                  </div>
                  <ArrowRight className="size-4 self-end text-muted-foreground" />
                </Card>
              </Link>
            )
          })}
        </div>

        {/* Recent reports */}
        <Card className="mt-6 p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-semibold text-foreground">Ocorrências recentes</h2>
            <Button variant="outline" size="sm" asChild>
              <Link href="/admin/ocorrencias">Ver todas</Link>
            </Button>
          </div>
          <div className="flex flex-col gap-3">
            {recent.map((r) => {
              const cat = getCategory(r.category)
              const Icon = cat.icon
              const date = new Date(r.createdAt).toLocaleDateString("pt-BR", { day: "2-digit", month: "short" })
              return (
                <Link
                  key={r.id}
                  href={`/admin/ocorrencias/${r.id}`}
                  className="flex items-center gap-3 rounded-lg border border-border p-3 transition-colors hover:bg-secondary"
                >
                  <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-secondary text-primary">
                    <Icon className="size-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-foreground">{cat.label}</p>
                    <p className="truncate text-xs text-muted-foreground">{r.protocol} · {r.address || "Sem endereço"}</p>
                  </div>
                  <div className="flex shrink-0 items-center gap-3">
                    <StatusBadge status={r.status} />
                    <span className="text-xs text-muted-foreground">{date}</span>
                  </div>
                </Link>
              )
            })}
          </div>
        </Card>
      </main>
    </div>
  )
}
