import { getCategory } from "@/lib/reports-meta"
import { StatusBadge, UrgencyTag } from "@/components/status-badge"

type Report = {
  id: number
  protocol: string
  category: string
  description: string
  urgency: string
  status: string
  address: string | null
  createdAt: Date | string
}

export function ReportCard({ report }: { report: Report }) {
  const category = getCategory(report.category)
  const Icon = category.icon
  const date = new Date(report.createdAt).toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  })

  return (
    <article className="flex flex-col gap-3 rounded-xl border border-border bg-card p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-secondary text-primary">
            <Icon className="size-5" />
          </div>
          <div>
            <h3 className="font-semibold leading-tight text-foreground">
              {category.label}
            </h3>
            <p className="font-mono text-xs text-muted-foreground">
              {report.protocol}
            </p>
          </div>
        </div>
        <StatusBadge status={report.status} />
      </div>

      <p className="line-clamp-2 text-sm leading-relaxed text-muted-foreground">
        {report.description}
      </p>

      {report.address && (
        <p className="line-clamp-1 text-sm text-foreground">{report.address}</p>
      )}

      <div className="mt-1 flex items-center justify-between border-t border-border pt-3">
        <UrgencyTag urgency={report.urgency} />
        <span className="text-xs text-muted-foreground">{date}</span>
      </div>
    </article>
  )
}
