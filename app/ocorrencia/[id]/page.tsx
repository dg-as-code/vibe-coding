import { redirect, notFound } from "next/navigation"
import { headers } from "next/headers"
import Link from "next/link"
import { auth } from "@/lib/auth"
import { getReport } from "@/app/actions/reports"
import { AppHeader } from "@/components/app-header"
import { StatusBadge, UrgencyTag } from "@/components/status-badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { getCategory, STATUSES } from "@/lib/reports-meta"
import { ArrowLeft, MapPin, Calendar, Tag, CheckCircle2, Clock, Loader2, Send } from "lucide-react"
import { cn } from "@/lib/utils"

export default async function OcorrenciaDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session?.user) redirect("/sign-in")

  const report = await getReport(Number(id))
  if (!report) notFound()

  const category = getCategory(report.category)
  const Icon = category.icon

  const date = new Date(report.createdAt).toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  })

  const statusIndex = STATUSES.findIndex((s) => s.id === report.status)

  const timelineIcons: Record<string, typeof CheckCircle2> = {
    recebida: CheckCircle2,
    analise: Loader2,
    andamento: Send,
    resolvida: CheckCircle2,
  }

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

        <div className="mt-6 flex flex-col gap-6">
          {/* Header card */}
          <Card className="p-6">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <Icon className="size-6" />
                </div>
                <div>
                  <h1 className="text-xl font-semibold text-foreground">{category.label}</h1>
                  <p className="font-mono text-sm text-muted-foreground">{report.protocol}</p>
                </div>
              </div>
              <StatusBadge status={report.status} />
            </div>
          </Card>

          {/* Details */}
          <Card className="flex flex-col gap-5 p-6">
            <h2 className="font-semibold text-foreground">Detalhes da ocorrência</h2>

            <div className="flex flex-col gap-4">
              <div className="flex items-start gap-3">
                <Tag className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                <div>
                  <p className="text-xs text-muted-foreground">Categoria</p>
                  <p className="text-sm font-medium text-foreground">{category.label}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Calendar className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                <div>
                  <p className="text-xs text-muted-foreground">Data do registro</p>
                  <p className="text-sm font-medium text-foreground">{date}</p>
                </div>
              </div>

              {report.address && (
                <div className="flex items-start gap-3">
                  <MapPin className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                  <div>
                    <p className="text-xs text-muted-foreground">Localização</p>
                    <p className="text-sm font-medium text-foreground">{report.address}</p>
                  </div>
                </div>
              )}

              <div className="flex items-start gap-3">
                <Clock className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                <div>
                  <p className="text-xs text-muted-foreground">Urgência</p>
                  <UrgencyTag urgency={report.urgency} />
                </div>
              </div>
            </div>

            <div className="border-t border-border pt-4">
              <p className="mb-2 text-xs text-muted-foreground">Descrição</p>
              <p className="text-sm leading-relaxed text-foreground">{report.description}</p>
            </div>
          </Card>

          {/* Timeline */}
          <Card className="p-6">
            <h2 className="mb-6 font-semibold text-foreground">Linha do tempo</h2>
            <div className="flex flex-col gap-0">
              {STATUSES.map((s, i) => {
                const isDone = i <= statusIndex
                const isActive = i === statusIndex
                const TIcon = timelineIcons[s.id] ?? CheckCircle2
                return (
                  <div key={s.id} className="flex gap-4">
                    <div className="flex flex-col items-center">
                      <div
                        className={cn(
                          "flex size-8 shrink-0 items-center justify-center rounded-full border-2",
                          isDone
                            ? "border-primary bg-primary text-primary-foreground"
                            : "border-border bg-background text-muted-foreground",
                        )}
                      >
                        <TIcon className="size-3.5" />
                      </div>
                      {i < STATUSES.length - 1 && (
                        <div
                          className={cn(
                            "my-1 w-0.5 flex-1",
                            i < statusIndex ? "bg-primary" : "bg-border",
                          )}
                          style={{ minHeight: 32 }}
                        />
                      )}
                    </div>
                    <div className={cn("pb-6", i === STATUSES.length - 1 && "pb-0")}>
                      <p
                        className={cn(
                          "text-sm font-medium",
                          isActive ? "text-primary" : isDone ? "text-foreground" : "text-muted-foreground",
                        )}
                      >
                        {s.label}
                      </p>
                      <p className="mt-0.5 text-xs text-muted-foreground">{s.description}</p>
                      {isActive && (
                        <span className="mt-1 inline-block rounded-full bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">
                          Status atual
                        </span>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          </Card>

          <div className="flex justify-end">
            <Button variant="outline" asChild>
              <Link href="/dashboard">Voltar ao painel</Link>
            </Button>
          </div>
        </div>
      </main>
    </div>
  )
}
