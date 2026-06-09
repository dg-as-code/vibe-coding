"use client"

import type React from "react"
import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { createReport } from "@/app/actions/reports"
import { CATEGORIES, URGENCIES, getCategory } from "@/lib/reports-meta"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils"
import { CheckCircle2, Copy, Loader2 } from "lucide-react"

type Created = { protocol: string; category: string }

export function NewReportForm() {
  const router = useRouter()
  const [category, setCategory] = useState<string>("")
  const [urgency, setUrgency] = useState<string>("media")
  const [description, setDescription] = useState("")
  const [address, setAddress] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [created, setCreated] = useState<Created | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    if (!category) {
      setError("Selecione uma categoria.")
      return
    }
    if (description.trim().length < 10) {
      setError("Descreva o problema com pelo menos 10 caracteres.")
      return
    }

    setLoading(true)
    try {
      const report = await createReport({
        category,
        description,
        urgency,
        address,
      })
      setCreated({ protocol: report.protocol, category: report.category })
    } catch {
      setError("Não foi possível registrar a ocorrência. Tente novamente.")
    } finally {
      setLoading(false)
    }
  }

  if (created) {
    return <SuccessView created={created} />
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6">
      {/* Categoria */}
      <Card className="p-5">
        <Label className="text-base font-semibold">Categoria do problema</Label>
        <p className="mb-4 mt-1 text-sm text-muted-foreground">
          Escolha o tipo que melhor descreve a ocorrência.
        </p>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {CATEGORIES.map((c) => {
            const Icon = c.icon
            const active = category === c.id
            return (
              <button
                type="button"
                key={c.id}
                onClick={() => setCategory(c.id)}
                className={cn(
                  "flex flex-col items-center gap-2 rounded-xl border p-4 text-center transition-colors",
                  active
                    ? "border-primary bg-primary/10"
                    : "border-border bg-background hover:bg-secondary",
                )}
                aria-pressed={active}
              >
                <Icon
                  className={cn(
                    "size-6",
                    active ? "text-primary" : "text-muted-foreground",
                  )}
                />
                <span
                  className={cn(
                    "text-sm font-medium leading-tight",
                    active ? "text-foreground" : "text-muted-foreground",
                  )}
                >
                  {c.label}
                </span>
              </button>
            )
          })}
        </div>
      </Card>

      {/* Detalhes */}
      <Card className="flex flex-col gap-5 p-5">
        <div className="flex flex-col gap-2">
          <Label htmlFor="description" className="text-base font-semibold">
            Descrição
          </Label>
          <Textarea
            id="description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Descreva o problema: o que está acontecendo, há quanto tempo, qual o risco..."
            rows={5}
            required
          />
        </div>

        <div className="flex flex-col gap-2">
          <Label htmlFor="address" className="text-base font-semibold">
            Localização
          </Label>
          <Input
            id="address"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="Rua, número e ponto de referência"
          />
          <p className="text-xs text-muted-foreground">
            Informe o endereço aproximado para facilitar a localização.
          </p>
        </div>

        <div className="flex flex-col gap-2">
          <Label className="text-base font-semibold">Urgência</Label>
          <div className="grid grid-cols-3 gap-3">
            {URGENCIES.map((u) => {
              const active = urgency === u.id
              return (
                <button
                  type="button"
                  key={u.id}
                  onClick={() => setUrgency(u.id)}
                  className={cn(
                    "flex flex-col items-center gap-0.5 rounded-lg border p-3 transition-colors",
                    active
                      ? "border-primary bg-primary/10"
                      : "border-border bg-background hover:bg-secondary",
                  )}
                  aria-pressed={active}
                >
                  <span className="text-sm font-medium text-foreground">
                    {u.label}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {u.description}
                  </span>
                </button>
              )
            })}
          </div>
        </div>
      </Card>

      {error && (
        <p className="text-sm text-destructive" role="alert">
          {error}
        </p>
      )}

      <div className="flex flex-col gap-3 sm:flex-row sm:justify-end">
        <Button type="button" variant="outline" asChild>
          <Link href="/dashboard">Cancelar</Link>
        </Button>
        <Button type="submit" disabled={loading}>
          {loading && <Loader2 className="size-4 animate-spin" />}
          {loading ? "Registrando..." : "Registrar ocorrência"}
        </Button>
      </div>
    </form>
  )
}

function SuccessView({ created }: { created: Created }) {
  const router = useRouter()
  const category = getCategory(created.category)
  const [copied, setCopied] = useState(false)

  const copy = async () => {
    await navigator.clipboard.writeText(created.protocol)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <Card className="flex flex-col items-center gap-5 p-8 text-center">
      <div className="flex size-16 items-center justify-center rounded-full bg-primary/15 text-primary">
        <CheckCircle2 className="size-9" />
      </div>
      <div>
        <h2 className="text-xl font-semibold text-foreground">
          Ocorrência registrada!
        </h2>
        <p className="mt-1 text-muted-foreground">
          Sua solicitação de {category.label.toLowerCase()} foi recebida e será
          analisada pela equipe.
        </p>
      </div>

      <div className="flex w-full max-w-xs flex-col items-center gap-2 rounded-xl border border-border bg-secondary p-4">
        <span className="text-xs uppercase tracking-wide text-muted-foreground">
          Protocolo
        </span>
        <div className="flex items-center gap-2">
          <span className="font-mono text-lg font-semibold text-foreground">
            {created.protocol}
          </span>
          <button
            type="button"
            onClick={copy}
            className="text-muted-foreground hover:text-foreground"
            aria-label="Copiar protocolo"
          >
            <Copy className="size-4" />
          </button>
        </div>
        {copied && <span className="text-xs text-primary">Copiado!</span>}
      </div>

      <div className="flex w-full flex-col gap-3 sm:flex-row sm:justify-center">
        <Button
          onClick={() => {
            router.push("/dashboard")
            router.refresh()
          }}
        >
          Ver minhas ocorrências
        </Button>
      </div>
    </Card>
  )
}
