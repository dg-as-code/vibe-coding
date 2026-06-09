"use client"

import { useState, useMemo } from "react"
import { CATEGORIES, STATUSES, getCategory } from "@/lib/reports-meta"
import { StatusBadge } from "@/components/status-badge"
import { Card } from "@/components/ui/card"
import { cn } from "@/lib/utils"
import { MapPin, Filter, X } from "lucide-react"

type Report = {
  id: number
  protocol: string
  category: string
  description: string
  urgency: string
  status: string
  address: string | null
  latitude: string | null
  longitude: string | null
  createdAt: Date | string
}

const urgencyColors: Record<string, string> = {
  alta: "bg-destructive text-destructive-foreground",
  media: "bg-accent text-accent-foreground",
  baixa: "bg-primary text-primary-foreground",
}

const urgencyDot: Record<string, string> = {
  alta: "🔴",
  media: "🟡",
  baixa: "🟢",
}

export function MapClient({ reports }: { reports: Report[] }) {
  const [filterCategory, setFilterCategory] = useState<string>("all")
  const [filterStatus, setFilterStatus] = useState<string>("all")
  const [selected, setSelected] = useState<Report | null>(null)

  const filtered = useMemo(() => {
    return reports.filter((r) => {
      if (filterCategory !== "all" && r.category !== filterCategory) return false
      if (filterStatus !== "all" && r.status !== filterStatus) return false
      return true
    })
  }, [reports, filterCategory, filterStatus])

  return (
    <div className="flex flex-col gap-4">
      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3 rounded-xl border border-border bg-card p-4">
        <div className="flex items-center gap-1.5 text-sm font-medium text-foreground">
          <Filter className="size-4" />
          Filtros
        </div>
        <div className="flex flex-wrap gap-2">
          <select
            className="rounded-lg border border-border bg-background px-3 py-1.5 text-sm text-foreground"
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
          >
            <option value="all">Todas categorias</option>
            {CATEGORIES.map((c) => (
              <option key={c.id} value={c.id}>{c.label}</option>
            ))}
          </select>
          <select
            className="rounded-lg border border-border bg-background px-3 py-1.5 text-sm text-foreground"
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
          >
            <option value="all">Todos os status</option>
            {STATUSES.map((s) => (
              <option key={s.id} value={s.id}>{s.label}</option>
            ))}
          </select>
        </div>
        <span className="ml-auto text-xs text-muted-foreground">
          {filtered.length} ocorrência{filtered.length !== 1 ? "s" : ""}
        </span>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
        <span>🔴 Alta prioridade</span>
        <span>🟡 Média prioridade</span>
        <span>🟢 Baixa / Resolvida</span>
      </div>

      {/* Map placeholder + list */}
      <div className="grid gap-4 lg:grid-cols-2">
        {/* Map area */}
        <div className="relative overflow-hidden rounded-xl border border-border bg-card">
          <div className="flex h-80 items-center justify-center bg-muted/40 lg:h-[520px]">
            <div className="text-center">
              <MapPin className="mx-auto mb-3 size-10 text-muted-foreground/40" />
              <p className="font-medium text-muted-foreground">Mapa Interativo</p>
              <p className="mt-1 text-sm text-muted-foreground/70">
                Integração com Google Maps / Leaflet
              </p>
              <p className="mt-3 text-xs text-muted-foreground/60">
                Iputinga, Recife – PE
              </p>
            </div>
            {/* Simulated pins */}
            <div className="pointer-events-none absolute inset-0">
              {filtered.slice(0, 8).map((r, i) => (
                <button
                  key={r.id}
                  className="pointer-events-auto absolute cursor-pointer text-xl transition-transform hover:scale-125"
                  style={{
                    left: `${20 + (i * 9) % 65}%`,
                    top: `${20 + (i * 11) % 55}%`,
                  }}
                  onClick={() => setSelected(selected?.id === r.id ? null : r)}
                  title={r.protocol}
                >
                  {r.status === "resolvida" ? "🟢" : urgencyDot[r.urgency] ?? "🟡"}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* List */}
        <div className="flex flex-col gap-3 lg:h-[520px] lg:overflow-y-auto">
          {selected && (
            <Card className="border-primary p-4">
              <div className="mb-3 flex items-start justify-between">
                <div>
                  <p className="font-semibold text-foreground">{getCategory(selected.category).label}</p>
                  <p className="font-mono text-xs text-muted-foreground">{selected.protocol}</p>
                </div>
                <div className="flex items-center gap-2">
                  <StatusBadge status={selected.status} />
                  <button onClick={() => setSelected(null)} className="text-muted-foreground hover:text-foreground">
                    <X className="size-4" />
                  </button>
                </div>
              </div>
              <p className="line-clamp-2 text-sm text-muted-foreground">{selected.description}</p>
              {selected.address && (
                <p className="mt-2 text-xs text-muted-foreground">
                  <MapPin className="mr-1 inline size-3" />
                  {selected.address}
                </p>
              )}
            </Card>
          )}

          {filtered.length === 0 ? (
            <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed border-border p-10 text-center">
              <MapPin className="size-8 text-muted-foreground/40" />
              <p className="text-sm text-muted-foreground">Nenhuma ocorrência encontrada</p>
            </div>
          ) : (
            filtered.slice(0, 20).map((r) => {
              const cat = getCategory(r.category)
              const Icon = cat.icon
              return (
                <button
                  key={r.id}
                  className={cn(
                    "flex items-start gap-3 rounded-xl border p-4 text-left transition-colors",
                    selected?.id === r.id
                      ? "border-primary bg-primary/5"
                      : "border-border bg-card hover:bg-secondary",
                  )}
                  onClick={() => setSelected(selected?.id === r.id ? null : r)}
                >
                  <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-secondary text-primary">
                    <Icon className="size-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate text-sm font-medium text-foreground">{cat.label}</p>
                      <StatusBadge status={r.status} />
                    </div>
                    <p className="line-clamp-1 text-xs text-muted-foreground">{r.description}</p>
                    {r.address && (
                      <p className="mt-0.5 truncate text-xs text-muted-foreground">
                        <MapPin className="mr-0.5 inline size-3" />
                        {r.address}
                      </p>
                    )}
                  </div>
                </button>
              )
            })
          )}
        </div>
      </div>
    </div>
  )
}
