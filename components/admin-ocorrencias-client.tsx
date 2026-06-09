"use client"

import { useState, useMemo } from "react"
import Link from "next/link"
import { CATEGORIES, STATUSES, getCategory } from "@/lib/reports-meta"
import { StatusBadge, UrgencyTag } from "@/components/status-badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Search, ArrowRight } from "lucide-react"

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

export function AdminOcorrenciasClient({ reports }: { reports: Report[] }) {
  const [search, setSearch] = useState("")
  const [filterStatus, setFilterStatus] = useState("all")
  const [filterCategory, setFilterCategory] = useState("all")

  const filtered = useMemo(() => {
    const q = search.toLowerCase()
    return reports.filter((r) => {
      if (filterStatus !== "all" && r.status !== filterStatus) return false
      if (filterCategory !== "all" && r.category !== filterCategory) return false
      if (q && !r.protocol.toLowerCase().includes(q) && !r.description.toLowerCase().includes(q) && !(r.address ?? "").toLowerCase().includes(q)) return false
      return true
    })
  }, [reports, search, filterStatus, filterCategory])

  return (
    <div className="flex flex-col gap-4">
      {/* Filters */}
      <div className="flex flex-wrap gap-3 rounded-xl border border-border bg-card p-4">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            className="pl-9"
            placeholder="Buscar por protocolo, descrição ou endereço..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select
          className="rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground"
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
        >
          <option value="all">Todos os status</option>
          {STATUSES.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
        </select>
        <select
          className="rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground"
          value={filterCategory}
          onChange={(e) => setFilterCategory(e.target.value)}
        >
          <option value="all">Todas categorias</option>
          {CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
        </select>
        <span className="self-center text-sm text-muted-foreground">{filtered.length} resultado{filtered.length !== 1 ? "s" : ""}</span>
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-xl border border-border bg-card">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border text-left">
              <th className="px-4 py-3 font-medium text-muted-foreground">Protocolo</th>
              <th className="px-4 py-3 font-medium text-muted-foreground">Categoria</th>
              <th className="hidden px-4 py-3 font-medium text-muted-foreground md:table-cell">Localização</th>
              <th className="px-4 py-3 font-medium text-muted-foreground">Urgência</th>
              <th className="px-4 py-3 font-medium text-muted-foreground">Status</th>
              <th className="hidden px-4 py-3 font-medium text-muted-foreground sm:table-cell">Data</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody>
            {filtered.map((r) => {
              const cat = getCategory(r.category)
              const Icon = cat.icon
              const date = new Date(r.createdAt).toLocaleDateString("pt-BR", { day: "2-digit", month: "short", year: "numeric" })
              return (
                <tr key={r.id} className="border-b border-border last:border-0 hover:bg-secondary/40">
                  <td className="px-4 py-3 font-mono text-xs text-muted-foreground">{r.protocol}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <div className="flex size-7 items-center justify-center rounded-md bg-secondary text-primary">
                        <Icon className="size-3.5" />
                      </div>
                      <span className="text-foreground">{cat.label}</span>
                    </div>
                  </td>
                  <td className="hidden px-4 py-3 text-muted-foreground md:table-cell">
                    <span className="line-clamp-1 max-w-[200px]">{r.address || "—"}</span>
                  </td>
                  <td className="px-4 py-3"><UrgencyTag urgency={r.urgency} /></td>
                  <td className="px-4 py-3"><StatusBadge status={r.status} /></td>
                  <td className="hidden px-4 py-3 text-muted-foreground sm:table-cell">{date}</td>
                  <td className="px-4 py-3">
                    <Button variant="ghost" size="sm" asChild>
                      <Link href={`/admin/ocorrencias/${r.id}`}>
                        <ArrowRight className="size-4" />
                      </Link>
                    </Button>
                  </td>
                </tr>
              )
            })}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={7} className="px-4 py-12 text-center text-muted-foreground">
                  Nenhuma ocorrência encontrada.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
