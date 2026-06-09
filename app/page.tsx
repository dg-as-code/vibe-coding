import Link from "next/link"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import { Logo } from "@/components/logo"
import {
  Construction,
  Lightbulb,
  Droplets,
  Trash2,
  ArrowRight,
  ClipboardList,
  Eye,
  CheckCircle2,
  Users,
} from "lucide-react"

const categories = [
  { icon: Construction, label: "Buracos na via" },
  { icon: Lightbulb, label: "Iluminação pública" },
  { icon: Droplets, label: "Esgoto e água" },
  { icon: Trash2, label: "Lixo e entulho" },
]

const steps = [
  {
    icon: ClipboardList,
    title: "Registre",
    text: "Descreva o problema, escolha a categoria e marque o local no bairro.",
  },
  {
    icon: Eye,
    title: "Acompanhe",
    text: "Receba um protocolo e veja o status da sua ocorrência em tempo real.",
  },
  {
    icon: CheckCircle2,
    title: "Resolva",
    text: "A equipe responsável atualiza cada etapa até a solução do problema.",
  },
]

export default function LandingPage() {
  return (
    <div className="flex min-h-svh flex-col bg-background">
      <header className="sticky top-0 z-40 border-b border-border bg-background/80 backdrop-blur">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-3">
          <Logo />
          <nav className="flex items-center gap-2">
            <Button variant="ghost" asChild>
              <Link href="/sign-in">Entrar</Link>
            </Button>
            <Button asChild>
              <Link href="/sign-up">Criar conta</Link>
            </Button>
          </nav>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero */}
        <section className="mx-auto grid w-full max-w-6xl items-center gap-10 px-4 py-12 md:grid-cols-2 md:py-20">
          <div className="flex flex-col gap-6">
            <span className="inline-flex w-fit items-center gap-2 rounded-full bg-secondary px-3 py-1 text-sm font-medium text-secondary-foreground">
              <Users className="size-4 text-primary" />
              Feito por e para moradores da Iputinga
            </span>
            <h1 className="text-balance text-4xl font-semibold leading-tight tracking-tight text-foreground md:text-5xl">
              O seu bairro melhor, um problema de cada vez
            </h1>
            <p className="text-pretty text-lg leading-relaxed text-muted-foreground">
              Registre buracos, falta de iluminação, esgoto a céu aberto e outros
              problemas urbanos. Acompanhe cada solicitação até a solução e ajude
              a transformar a Iputinga.
            </p>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Button size="lg" asChild>
                <Link href="/sign-up">
                  Registrar ocorrência
                  <ArrowRight className="size-4" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <Link href="/sign-in">Já tenho conta</Link>
              </Button>
            </div>
          </div>
          <div className="relative">
            <div className="overflow-hidden rounded-2xl border border-border shadow-sm">
              <Image
                src="/iputinga-bairro.png"
                alt="Vista aérea do bairro da Iputinga em Recife"
                width={720}
                height={560}
                className="h-full w-full object-cover"
                priority
              />
            </div>
          </div>
        </section>

        {/* Categories */}
        <section className="border-y border-border bg-card">
          <div className="mx-auto w-full max-w-6xl px-4 py-12">
            <h2 className="text-center text-2xl font-semibold tracking-tight text-foreground">
              O que você pode reportar
            </h2>
            <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-4">
              {categories.map((c) => (
                <div
                  key={c.label}
                  className="flex flex-col items-center gap-3 rounded-xl border border-border bg-background p-6 text-center"
                >
                  <div className="flex size-12 items-center justify-center rounded-full bg-secondary text-primary">
                    <c.icon className="size-6" />
                  </div>
                  <span className="font-medium text-foreground">{c.label}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* How it works */}
        <section className="mx-auto w-full max-w-6xl px-4 py-12 md:py-16">
          <h2 className="text-center text-2xl font-semibold tracking-tight text-foreground">
            Como funciona
          </h2>
          <p className="mx-auto mt-2 max-w-xl text-center text-muted-foreground">
            Três passos simples para dar voz ao seu bairro.
          </p>
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {steps.map((s, i) => (
              <div
                key={s.title}
                className="flex flex-col gap-4 rounded-xl border border-border bg-card p-6"
              >
                <div className="flex items-center justify-between">
                  <div className="flex size-11 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <s.icon className="size-6" />
                  </div>
                  <span className="text-3xl font-semibold text-border">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                </div>
                <h3 className="text-lg font-semibold text-foreground">
                  {s.title}
                </h3>
                <p className="leading-relaxed text-muted-foreground">{s.text}</p>
              </div>
            ))}
          </div>
        </section>

        {/* CTA */}
        <section className="mx-auto w-full max-w-6xl px-4 pb-16">
          <div className="flex flex-col items-center gap-5 rounded-2xl bg-primary px-6 py-12 text-center text-primary-foreground">
            <h2 className="text-balance text-2xl font-semibold tracking-tight text-primary-foreground md:text-3xl">
              Participe da transformação da Iputinga
            </h2>
            <p className="max-w-xl text-pretty leading-relaxed text-primary-foreground/80">
              Crie sua conta gratuitamente e comece a registrar as melhorias que o
              seu bairro precisa.
            </p>
            <Button size="lg" variant="secondary" asChild>
              <Link href="/sign-up">
                Criar minha conta
                <ArrowRight className="size-4" />
              </Link>
            </Button>
          </div>
        </section>
      </main>

      <footer className="border-t border-border bg-card">
        <div className="mx-auto flex w-full max-w-6xl flex-col items-center justify-between gap-4 px-4 py-6 sm:flex-row">
          <Logo />
          <p className="text-sm text-muted-foreground">
            Plataforma comunitária da Iputinga, Recife - PE
          </p>
        </div>
      </footer>
    </div>
  )
}
