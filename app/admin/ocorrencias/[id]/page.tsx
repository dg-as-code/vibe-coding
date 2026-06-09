import { redirect, notFound } from "next/navigation"
import { headers } from "next/headers"
import { auth } from "@/lib/auth"
import { getAdminReport } from "@/app/actions/reports"
import { AdminHeader } from "@/components/admin-header"
import { AdminReportDetail } from "@/components/admin-report-detail"
import Link from "next/link"
import { ArrowLeft } from "lucide-react"

export default async function AdminOcorrenciaDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session?.user) redirect("/sign-in")
  if (session.user.email !== process.env.ADMIN_EMAIL) redirect("/dashboard")

  const report = await getAdminReport(Number(id))
  if (!report) notFound()

  return (
    <div className="min-h-svh bg-background">
      <AdminHeader name={session.user.name} email={session.user.email} />
      <main className="mx-auto w-full max-w-2xl px-4 py-8">
        <Link
          href="/admin/ocorrencias"
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="size-4" />
          Voltar à lista
        </Link>
        <div className="mt-6">
          <AdminReportDetail report={report} />
        </div>
      </main>
    </div>
  )
}
