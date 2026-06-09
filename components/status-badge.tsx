import { getStatus, getUrgency, type StatusId } from "@/lib/reports-meta"
import { cn } from "@/lib/utils"

const statusStyles: Record<StatusId, string> = {
  recebida: "bg-secondary text-secondary-foreground",
  analise: "bg-chart-2/15 text-chart-2",
  andamento: "bg-accent/25 text-accent-foreground",
  resolvida: "bg-primary/15 text-primary",
}

export function StatusBadge({ status }: { status: string }) {
  const s = getStatus(status)
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium",
        statusStyles[s.id],
      )}
    >
      <span className="size-1.5 rounded-full bg-current" />
      {s.label}
    </span>
  )
}

const urgencyStyles: Record<string, string> = {
  baixa: "text-muted-foreground",
  media: "text-chart-4",
  alta: "text-destructive",
}

export function UrgencyTag({ urgency }: { urgency: string }) {
  const u = getUrgency(urgency)
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 text-xs font-medium",
        urgencyStyles[u.id],
      )}
    >
      Urgência {u.label.toLowerCase()}
    </span>
  )
}
