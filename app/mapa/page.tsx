import { redirect } from "next/navigation"
import { headers } from "next/headers"
import { auth } from "@/lib/auth"
import { getPublicReports } from "@/app/actions/reports"
import { AppHeader } from "@/components/app-header"
import { MapClient } from "@/components/map-client"

export default async function MapaPage() {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session?.user) redirect("/sign-in")

  const reports = await getPublicReports()

  return (
    <div className="min-h-svh bg-background">
      <AppHeader name={session.user.name} email={session.user.email} />
      <main className="mx-auto w-full max-w-6xl px-4 py-8">
        <div className="mb-6 flex flex-col gap-1">
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            Mapa Comunitário
          </h1>
          <p className="text-muted-foreground">
            Visualize todas as ocorrências registradas na Iputinga.
          </p>
        </div>
        <MapClient reports={reports} />
      </main>
    </div>
  )
}
