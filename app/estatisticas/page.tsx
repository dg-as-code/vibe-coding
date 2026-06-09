import { redirect } from "next/navigation"
import { headers } from "next/headers"
import { auth } from "@/lib/auth"
import { getStats } from "@/app/actions/reports"
import { AppHeader } from "@/components/app-header"
import { Card } from "@/components/ui/card"
import { CATEGORIES, STATUSES, getCategory, getStatus } from "@/lib/reports-meta"
import { BarChart3, CheckCircle2, Clock, Users } from "lucide-react"

export default async function EstatisticasPage() {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session?.user) redirect("/sign-in")

  const stats = await getStats()
  const taxaResolucao = stats.total > 0 ? Math.round((stats.resolvidas / stats.total) * 100) : 0

  return (
    <div className="min-h-svh bg-background">
      <AppHeader name={session.user.name} email={session.user.email} />

      <main className="mx-auto w-full max-w-5xl px-4 py-8">
        <div className="mb-6 flex flex-col gap-1">
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            Estatísticas da Comunidade
          </h1>
          <p className="text-muted-foreground">
            Dados sobre as ocorrências registradas na Iputinga.
          </p>
        </div>

        {/* KPIs */}
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {[
            { icon: BarChart3, label: "Total de ocorrências", value: stats.total, color: "text-primary" },
            { icon: CheckCircle2, label: "Resolvidas", value: stats.resolvidas, color: "text-primary" },
            { icon: Clock, label: "Tempo médio (dias)", value: stats.avgResolution.toFixed(1), color: "text-accent-foreground" },
            { icon: Users, label: "Taxa de resolução", value: `${taxaResolucao}%`, color: "text-primary" },
          ].map((kpi) => {
            const Icon = kpi.icon
            return (
              <Card key={kpi.label} className="p-5">
                <div className="mb-3 flex size-10 items-center justify-center rounded-lg bg-secondary">
                  <Icon className={`size-5 ${kpi.color}`} />
                </div>
                <p className={`text-3xl font-bold ${kpi.color}`}>{kpi.value}</p>
                <p className="mt-1 text-sm text-muted-foreground">{kpi.label}</p>
              </Card>
            )
          })}
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-2">
          {/* Por categoria */}
          <Card className="p-6">
            <h2 className="mb-5 font-semibold text-foreground">Ocorrências por categoria</h2>
            <div className="flex flex-col gap-3">
              {CATEGORIES.map((cat) => {
                const count = stats.byCategory[cat.id] || 0
                const pct = stats.total > 0 ? (count / stats.total) * 100 : 0
                const Icon = cat.icon
                return (
                  <div key={cat.id} className="flex flex-col gap-1.5">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Icon className="size-4 text-muted-foreground" />
                        <span className="text-sm text-foreground">{cat.label}</span>
                      </div>
                      <span className="text-sm font-medium text-foreground">{count}</span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-secondary">
                      <div
                        className="h-full rounded-full bg-primary transition-all duration-500"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                )
              })}
            </div>
          </Card>

          {/* Por status */}
          <Card className="p-6">
            <h2 className="mb-5 font-semibold text-foreground">Ocorrências por status</h2>
            <div className="flex flex-col gap-4">
              {STATUSES.map((s) => {
                const count = stats.byStatus[s.id] || 0
                const pct = stats.total > 0 ? (count / stats.total) * 100 : 0
                return (
                  <div key={s.id} className="flex flex-col gap-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-foreground">{s.label}</span>
                      <span className="text-sm font-medium text-foreground">{count}</span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-secondary">
                      <div
                        className="h-full rounded-full bg-primary transition-all duration-500"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <p className="text-xs text-muted-foreground">{pct.toFixed(0)}% do total</p>
                  </div>
                )
              })}
            </div>

            {/* Taxa geral */}
            <div className="mt-6 rounded-xl bg-primary/10 p-4 text-center">
              <p className="text-3xl font-bold text-primary">{taxaResolucao}%</p>
              <p className="mt-1 text-sm text-muted-foreground">Taxa geral de resolução</p>
            </div>
          </Card>
        </div>

        {/* Problemas mais frequentes */}
        <Card className="mt-6 p-6">
          <h2 className="mb-5 font-semibold text-foreground">Problemas mais frequentes</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {Object.entries(stats.byCategory)
              .sort(([, a], [, b]) => b - a)
              .slice(0, 4)
              .map(([catId, count], i) => {
                const cat = getCategory(catId)
                const Icon = cat.icon
                return (
                  <div
                    key={catId}
                    className="flex flex-col items-center gap-2 rounded-xl bg-secondary p-4 text-center"
                  >
                    <span className="text-2xl font-bold text-muted-foreground">#{i + 1}</span>
                    <div className="flex size-10 items-center justify-center rounded-lg bg-card text-primary">
                      <Icon className="size-5" />
                    </div>
                    <p className="text-sm font-medium text-foreground">{cat.label}</p>
                    <p className="text-xs text-muted-foreground">{count} registro{count !== 1 ? "s" : ""}</p>
                  </div>
                )
              })}
          </div>
        </Card>
      </main>
    </div>
  )
}
