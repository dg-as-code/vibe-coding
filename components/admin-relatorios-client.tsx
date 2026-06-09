"use client"

import { useState } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { CATEGORIES, STATUSES, getCategory } from "@/lib/reports-meta"
import { StatusBadge, UrgencyTag } from "@/components/status-badge"
import { FileText, Download, BarChart3, CheckCircle2, Clock } from "lucide-react"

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

type Stats = {
  total: number
  resolvidas: number
  pendentes: number
  byCategory: Record<string, number>
  byStatus: Record<string, number>
  avgResolution: number
}

export function AdminRelatoriosClient({ reports, stats }: { reports: Report[]; stats: Stats }) {
  const [filterStatus, setFilterStatus] = useState("all")
  const [filterCategory, setFilterCategory] = useState("all")
  const [startDate, setStartDate] = useState("")
  const [endDate, setEndDate] = useState("")

  const taxaResolucao = stats.total > 0 ? Math.round((stats.resolvidas / stats.total) * 100) : 0

  const filtered = reports.filter((r) => {
    if (filterStatus !== "all" && r.status !== filterStatus) return false
    if (filterCategory !== "all" && r.category !== filterCategory) return false
    if (startDate && new Date(r.createdAt) < new Date(startDate)) return false
    if (endDate && new Date(r.createdAt) > new Date(endDate + "T23:59:59")) return false
    return true
  })

  const exportCSV = () => {
    const rows = [
      ["Protocolo", "Categoria", "Urgência", "Status", "Endereço", "Descrição", "Data"].join(";"),
      ...filtered.map((r) => [
        r.protocol,
        getCategory(r.category).label,
        r.urgency,
        r.status,
        r.address ?? "",
        r.description.replace(/;/g, ","),
        new Date(r.createdAt).toLocaleDateString("pt-BR"),
      ].join(";")),
    ].join("\n")

    const blob = new Blob(["\uFEFF" + rows], { type: "text/csv;charset=utf-8" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `iputinga-ocorrencias-${new Date().toISOString().slice(0, 10)}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="flex flex-col gap-6">
      {/* KPIs */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {[
          { icon: BarChart3, label: "Total", value: stats.total },
          { icon: CheckCircle2, label: "Resolvidas", value: stats.resolvidas },
          { icon: FileText, label: "Pendentes", value: stats.pendentes },
          { icon: Clock, label: "Taxa de resolução", value: `${taxaResolucao}%` },
        ].map((kpi) => {
          const Icon = kpi.icon
          return (
            <Card key={kpi.label} className="p-4">
              <div className="mb-2 flex size-8 items-center justify-center rounded-lg bg-secondary text-primary">
                <Icon className="size-4" />
              </div>
              <p className="text-2xl font-bold text-foreground">{kpi.value}</p>
              <p className="text-xs text-muted-foreground">{kpi.label}</p>
            </Card>
          )
        })}
      </div>

      {/* Filtros e exportação */}
      <Card className="p-6">
        <h2 className="mb-4 font-semibold text-foreground">Filtros e exportação</h2>
        <div className="flex flex-wrap gap-3">
          <select
            className="rounded-lg border border-border bg-background px-3 py-2 text-sm"
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
          >
            <option value="all">Todos os status</option>
            {STATUSES.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
          </select>
          <select
            className="rounded-lg border border-border bg-background px-3 py-2 text-sm"
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
          >
            <option value="all">Todas categorias</option>
            {CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
          </select>
          <input
            type="date"
            className="rounded-lg border border-border bg-background px-3 py-2 text-sm"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            placeholder="Data inicial"
          />
          <input
            type="date"
            className="rounded-lg border border-border bg-background px-3 py-2 text-sm"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
          />
          <div className="ml-auto flex gap-2">
            <span className="self-center text-sm text-muted-foreground">{filtered.length} registros</span>
            <Button onClick={exportCSV} className="gap-2">
              <Download className="size-4" />
              Exportar CSV
            </Button>
          </div>
        </div>
      </Card>

      {/* Por categoria */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="p-6">
          <h2 className="mb-4 font-semibold text-foreground">Por categoria</h2>
          <div className="flex flex-col gap-3">
            {CATEGORIES.map((cat) => {
              const count = filtered.filter((r) => r.category === cat.id).length
              const pct = filtered.length > 0 ? (count / filtered.length) * 100 : 0
              const Icon = cat.icon
              return (
                <div key={cat.id} className="flex flex-col gap-1">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Icon className="size-3.5 text-muted-foreground" />
                      <span className="text-sm text-foreground">{cat.label}</span>
                    </div>
                    <span className="text-sm font-medium text-foreground">{count}</span>
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-secondary">
                    <div className="h-full rounded-full bg-primary" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              )
            })}
          </div>
        </Card>

        <Card className="p-6">
          <h2 className="mb-4 font-semibold text-foreground">Por status</h2>
          <div className="flex flex-col gap-3">
            {STATUSES.map((s) => {
              const count = filtered.filter((r) => r.status === s.id).length
              const pct = filtered.length > 0 ? (count / filtered.length) * 100 : 0
              return (
                <div key={s.id} className="flex flex-col gap-1">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-foreground">{s.label}</span>
                    <span className="text-sm font-medium text-foreground">{count}</span>
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-secondary">
                    <div className="h-full rounded-full bg-primary" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              )
            })}
          </div>
        </Card>
      </div>

      {/* Preview table */}
      <Card className="overflow-hidden">
        <div className="border-b border-border px-4 py-3">
          <h2 className="font-semibold text-foreground">Preview dos dados ({filtered.length} registros)</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-left">
                <th className="px-4 py-2 font-medium text-muted-foreground">Protocolo</th>
                <th className="px-4 py-2 font-medium text-muted-foreground">Categoria</th>
                <th className="hidden px-4 py-2 font-medium text-muted-foreground sm:table-cell">Urgência</th>
                <th className="px-4 py-2 font-medium text-muted-foreground">Status</th>
                <th className="hidden px-4 py-2 font-medium text-muted-foreground md:table-cell">Data</th>
              </tr>
            </thead>
            <tbody>
              {filtered.slice(0, 10).map((r) => {
                const date = new Date(r.createdAt).toLocaleDateString("pt-BR", { day: "2-digit", month: "short", year: "numeric" })
                return (
                  <tr key={r.id} className="border-b border-border last:border-0">
                    <td className="px-4 py-2 font-mono text-xs text-muted-foreground">{r.protocol}</td>
                    <td className="px-4 py-2 text-foreground">{getCategory(r.category).label}</td>
                    <td className="hidden px-4 py-2 sm:table-cell"><UrgencyTag urgency={r.urgency} /></td>
                    <td className="px-4 py-2"><StatusBadge status={r.status} /></td>
                    <td className="hidden px-4 py-2 text-muted-foreground md:table-cell">{date}</td>
                  </tr>
                )
              })}
              {filtered.length > 10 && (
                <tr>
                  <td colSpan={5} className="px-4 py-3 text-center text-xs text-muted-foreground">
                    ... e mais {filtered.length - 10} registros. Exporte o CSV para ver todos.
                  </td>
                </tr>
              )}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-4 py-10 text-center text-muted-foreground">
                    Nenhum registro encontrado com os filtros selecionados.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  )
}
