"use client"

import { useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import { updateReportStatus } from "@/app/actions/reports"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { StatusBadge, UrgencyTag } from "@/components/status-badge"
import { getCategory, STATUSES } from "@/lib/reports-meta"
import { MapPin, Calendar, Tag, Clock, CheckCircle2, Loader2, Send } from "lucide-react"
import { cn } from "@/lib/utils"

type Report = {
  id: number
  protocol: string
  category: string
  description: string
  urgency: string
  status: string
  address: string | null
  createdAt: Date | string
  updatedAt: Date | string
}

const timelineIcons: Record<string, typeof CheckCircle2> = {
  recebida: CheckCircle2,
  analise: Loader2,
  andamento: Send,
  resolvida: CheckCircle2,
}

export function AdminReportDetail({ report }: { report: Report }) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [newStatus, setNewStatus] = useState(report.status)
  const [observation, setObservation] = useState("")
  const [saved, setSaved] = useState(false)

  const category = getCategory(report.category)
  const Icon = category.icon
  const statusIndex = STATUSES.findIndex((s) => s.id === report.status)

  const date = new Date(report.createdAt).toLocaleDateString("pt-BR", {
    day: "2-digit", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit",
  })

  const handleSave = () => {
    startTransition(async () => {
      await updateReportStatus(report.id, newStatus, observation)
      setSaved(true)
      router.refresh()
      setTimeout(() => setSaved(false), 2500)
    })
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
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
        <h2 className="font-semibold text-foreground">Detalhes</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="flex items-start gap-3">
            <Calendar className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
            <div>
              <p className="text-xs text-muted-foreground">Registrado em</p>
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
                  <div className={cn(
                    "flex size-8 shrink-0 items-center justify-center rounded-full border-2",
                    isDone ? "border-primary bg-primary text-primary-foreground" : "border-border bg-background text-muted-foreground",
                  )}>
                    <TIcon className="size-3.5" />
                  </div>
                  {i < STATUSES.length - 1 && (
                    <div className={cn("my-1 w-0.5", i < statusIndex ? "bg-primary" : "bg-border")} style={{ minHeight: 32 }} />
                  )}
                </div>
                <div className={cn("pb-6", i === STATUSES.length - 1 && "pb-0")}>
                  <p className={cn("text-sm font-medium", isActive ? "text-primary" : isDone ? "text-foreground" : "text-muted-foreground")}>
                    {s.label}
                  </p>
                  <p className="mt-0.5 text-xs text-muted-foreground">{s.description}</p>
                </div>
              </div>
            )
          })}
        </div>
      </Card>

      {/* Update status */}
      <Card className="p-6">
        <h2 className="mb-5 font-semibold text-foreground">Atualizar status</h2>
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <Label>Novo status</Label>
            <div className="grid grid-cols-2 gap-3">
              {STATUSES.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setNewStatus(s.id)}
                  className={cn(
                    "flex flex-col gap-0.5 rounded-lg border p-3 text-left transition-colors",
                    newStatus === s.id ? "border-primary bg-primary/10" : "border-border hover:bg-secondary",
                  )}
                >
                  <span className="text-sm font-medium text-foreground">{s.label}</span>
                  <span className="text-xs text-muted-foreground">{s.description}</span>
                </button>
              ))}
            </div>
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="obs">Observação (opcional)</Label>
            <Textarea
              id="obs"
              value={observation}
              onChange={(e) => setObservation(e.target.value)}
              placeholder="Adicione uma nota sobre a atualização..."
              rows={3}
            />
          </div>
          {saved && <p className="text-sm text-primary">Status atualizado com sucesso!</p>}
          <div className="flex justify-end">
            <Button onClick={handleSave} disabled={isPending || newStatus === report.status}>
              {isPending && <Loader2 className="size-4 animate-spin" />}
              Salvar atualização
            </Button>
          </div>
        </div>
      </Card>
    </div>
  )
}
