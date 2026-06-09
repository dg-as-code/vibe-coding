"use server"

import { auth } from "@/lib/auth"
import { db } from "@/lib/db"
import { reports, user } from "@/lib/db/schema"
import { and, desc, eq, count, sql } from "drizzle-orm"
import { headers } from "next/headers"
import { revalidatePath } from "next/cache"

async function getUserId() {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session?.user) throw new Error("Não autorizado")
  return session.user.id
}

async function getAdminSession() {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session?.user) throw new Error("Não autorizado")
  if (session.user.email !== process.env.ADMIN_EMAIL) throw new Error("Sem permissão")
  return session
}

function generateProtocol() {
  const year = new Date().getFullYear()
  const rand = Math.floor(100000 + Math.random() * 900000)
  return `IPU-${year}-${rand}`
}

export async function getReports() {
  const userId = await getUserId()
  return db.select().from(reports).where(eq(reports.userId, userId)).orderBy(desc(reports.createdAt))
}

export async function getReport(id: number) {
  const userId = await getUserId()
  const rows = await db
    .select()
    .from(reports)
    .where(and(eq(reports.id, id), eq(reports.userId, userId)))
    .limit(1)
  return rows[0] ?? null
}

export async function getAllReports() {
  await getAdminSession()
  return db.select().from(reports).orderBy(desc(reports.createdAt))
}

export async function getPublicReports() {
  return db.select().from(reports).orderBy(desc(reports.createdAt)).limit(200)
}

export async function getAdminReport(id: number) {
  await getAdminSession()
  const rows = await db.select().from(reports).where(eq(reports.id, id)).limit(1)
  return rows[0] ?? null
}

export async function updateReportStatus(id: number, status: string, observation?: string) {
  await getAdminSession()
  await db
    .update(reports)
    .set({ status, updatedAt: new Date() })
    .where(eq(reports.id, id))
  revalidatePath("/admin/ocorrencias")
  revalidatePath(`/admin/ocorrencias/${id}`)
}

export async function getStats() {
  const allReports = await db.select().from(reports)
  const total = allReports.length
  const resolvidas = allReports.filter((r) => r.status === "resolvida").length
  const pendentes = allReports.filter((r) => r.status !== "resolvida" && r.status !== "cancelada").length

  const byCategory: Record<string, number> = {}
  const byStatus: Record<string, number> = {}
  for (const r of allReports) {
    byCategory[r.category] = (byCategory[r.category] || 0) + 1
    byStatus[r.status] = (byStatus[r.status] || 0) + 1
  }

  const resolvedReports = allReports.filter(
    (r) => r.status === "resolvida"
  )
  const avgResolution =
    resolvedReports.length > 0
      ? resolvedReports.reduce((acc, r) => {
          const diff = new Date(r.updatedAt).getTime() - new Date(r.createdAt).getTime()
          return acc + diff / (1000 * 60 * 60 * 24)
        }, 0) / resolvedReports.length
      : 0

  return { total, resolvidas, pendentes, byCategory, byStatus, avgResolution }
}

export type CreateReportInput = {
  category: string
  description: string
  urgency: string
  address?: string
  latitude?: string
  longitude?: string
  imageUrl?: string
}

export async function createReport(input: CreateReportInput) {
  const userId = await getUserId()

  if (!input.category || !input.description?.trim()) {
    throw new Error("Categoria e descrição são obrigatórias")
  }

  const protocol = generateProtocol()

  const [created] = await db
    .insert(reports)
    .values({
      userId,
      protocol,
      category: input.category,
      description: input.description.trim(),
      urgency: input.urgency || "media",
      status: "recebida",
      address: input.address?.trim() || null,
      latitude: input.latitude || null,
      longitude: input.longitude || null,
      imageUrl: input.imageUrl || null,
    })
    .returning()

  revalidatePath("/dashboard")
  return created
}

export async function updateProfile(name: string, phone?: string) {
  const userId = await getUserId()
  await db.update(user).set({ name, updatedAt: new Date() }).where(eq(user.id, userId))
  revalidatePath("/perfil")
}

export async function deleteReport(id: number) {
  const userId = await getUserId()
  await db.delete(reports).where(and(eq(reports.id, id), eq(reports.userId, userId)))
  revalidatePath("/dashboard")
}
