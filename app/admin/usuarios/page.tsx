import { redirect } from "next/navigation"
import { headers } from "next/headers"
import { auth } from "@/lib/auth"
import { db } from "@/lib/db"
import { user } from "@/lib/db/schema"
import { desc } from "drizzle-orm"
import { AdminHeader } from "@/components/admin-header"
import { Card } from "@/components/ui/card"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Users } from "lucide-react"

export default async function AdminUsuariosPage() {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session?.user) redirect("/sign-in")
  if (session.user.email !== process.env.ADMIN_EMAIL) redirect("/dashboard")

  const users = await db.select().from(user).orderBy(desc(user.createdAt))

  return (
    <div className="min-h-svh bg-background">
      <AdminHeader name={session.user.name} email={session.user.email} />
      <main className="mx-auto w-full max-w-6xl px-4 py-8">
        <div className="mb-6">
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">Usuários cadastrados</h1>
          <p className="text-muted-foreground">{users.length} morador{users.length !== 1 ? "es" : ""} registrado{users.length !== 1 ? "s" : ""}.</p>
        </div>

        <Card className="overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-left">
                <th className="px-4 py-3 font-medium text-muted-foreground">Usuário</th>
                <th className="hidden px-4 py-3 font-medium text-muted-foreground sm:table-cell">E-mail</th>
                <th className="hidden px-4 py-3 font-medium text-muted-foreground md:table-cell">Cadastrado em</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => {
                const initials = u.name.split(" ").map((n) => n[0]).slice(0, 2).join("").toUpperCase()
                const date = new Date(u.createdAt).toLocaleDateString("pt-BR", { day: "2-digit", month: "short", year: "numeric" })
                return (
                  <tr key={u.id} className="border-b border-border last:border-0 hover:bg-secondary/40">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <Avatar className="size-8">
                          <AvatarFallback className="bg-primary/10 text-primary text-xs">{initials}</AvatarFallback>
                        </Avatar>
                        <span className="font-medium text-foreground">{u.name}</span>
                      </div>
                    </td>
                    <td className="hidden px-4 py-3 text-muted-foreground sm:table-cell">{u.email}</td>
                    <td className="hidden px-4 py-3 text-muted-foreground md:table-cell">{date}</td>
                  </tr>
                )
              })}
              {users.length === 0 && (
                <tr>
                  <td colSpan={3} className="px-4 py-12 text-center text-muted-foreground">
                    <Users className="mx-auto mb-2 size-8 opacity-30" />
                    Nenhum usuário cadastrado ainda.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </Card>
      </main>
    </div>
  )
}
