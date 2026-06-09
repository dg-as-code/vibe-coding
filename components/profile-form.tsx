"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { authClient } from "@/lib/auth-client"
import { updateProfile } from "@/app/actions/reports"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import { User, Mail, Lock, Trash2, Loader2, CheckCircle2 } from "lucide-react"

export function ProfileForm({ user }: { user: { name: string; email: string } }) {
  const router = useRouter()
  const [name, setName] = useState(user.name)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const [currentPassword, setCurrentPassword] = useState("")
  const [newPassword, setNewPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [pwError, setPwError] = useState<string | null>(null)
  const [pwSaving, setPwSaving] = useState(false)
  const [pwSaved, setPwSaved] = useState(false)

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    if (!name.trim()) { setError("Nome é obrigatório."); return }
    setSaving(true)
    try {
      await updateProfile(name.trim())
      setSaved(true)
      setTimeout(() => setSaved(false), 2500)
    } catch {
      setError("Não foi possível salvar. Tente novamente.")
    } finally {
      setSaving(false)
    }
  }

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault()
    setPwError(null)
    if (!newPassword || newPassword.length < 8) {
      setPwError("A nova senha deve ter pelo menos 8 caracteres.")
      return
    }
    if (newPassword !== confirmPassword) {
      setPwError("As senhas não coincidem.")
      return
    }
    setPwSaving(true)
    try {
      await authClient.changePassword({ currentPassword, newPassword })
      setPwSaved(true)
      setCurrentPassword("")
      setNewPassword("")
      setConfirmPassword("")
      setTimeout(() => setPwSaved(false), 2500)
    } catch {
      setPwError("Senha atual incorreta ou erro ao alterar.")
    } finally {
      setPwSaving(false)
    }
  }

  const handleSignOut = async () => {
    await authClient.signOut()
    router.push("/")
    router.refresh()
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Info pessoal */}
      <Card className="p-6">
        <div className="mb-5 flex items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-lg bg-secondary text-primary">
            <User className="size-5" />
          </div>
          <div>
            <h2 className="font-semibold text-foreground">Informações pessoais</h2>
            <p className="text-sm text-muted-foreground">Atualize seus dados de cadastro</p>
          </div>
        </div>
        <form onSubmit={handleSaveProfile} className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <Label htmlFor="name">Nome completo</Label>
            <Input id="name" value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="email">E-mail</Label>
            <div className="flex items-center gap-2">
              <Mail className="size-4 shrink-0 text-muted-foreground" />
              <Input id="email" value={user.email} disabled className="text-muted-foreground" />
            </div>
            <p className="text-xs text-muted-foreground">O e-mail não pode ser alterado.</p>
          </div>
          {error && <p className="text-sm text-destructive">{error}</p>}
          <div className="flex justify-end">
            <Button type="submit" disabled={saving}>
              {saving ? <Loader2 className="size-4 animate-spin" /> : saved ? <CheckCircle2 className="size-4" /> : null}
              {saved ? "Salvo!" : saving ? "Salvando..." : "Salvar alterações"}
            </Button>
          </div>
        </form>
      </Card>

      {/* Senha */}
      <Card className="p-6">
        <div className="mb-5 flex items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-lg bg-secondary text-primary">
            <Lock className="size-5" />
          </div>
          <div>
            <h2 className="font-semibold text-foreground">Alterar senha</h2>
            <p className="text-sm text-muted-foreground">Use uma senha segura e única</p>
          </div>
        </div>
        <form onSubmit={handleChangePassword} className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <Label htmlFor="current-pw">Senha atual</Label>
            <Input id="current-pw" type="password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="new-pw">Nova senha</Label>
            <Input id="new-pw" type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="confirm-pw">Confirmar nova senha</Label>
            <Input id="confirm-pw" type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} />
          </div>
          {pwError && <p className="text-sm text-destructive">{pwError}</p>}
          {pwSaved && <p className="text-sm text-primary">Senha alterada com sucesso!</p>}
          <div className="flex justify-end">
            <Button type="submit" variant="outline" disabled={pwSaving}>
              {pwSaving && <Loader2 className="size-4 animate-spin" />}
              Alterar senha
            </Button>
          </div>
        </form>
      </Card>

      {/* Sair / excluir */}
      <Card className="p-6">
        <h2 className="mb-4 font-semibold text-foreground">Conta</h2>
        <div className="flex flex-col gap-3">
          <Button variant="outline" onClick={handleSignOut} className="w-full sm:w-auto">
            Sair da conta
          </Button>
          <Separator />
          <div>
            <p className="mb-2 text-sm text-muted-foreground">
              Ao excluir sua conta, todos os seus dados serão permanentemente removidos.
            </p>
            <Button variant="destructive" size="sm" className="gap-2" disabled>
              <Trash2 className="size-4" />
              Excluir minha conta
            </Button>
          </div>
        </div>
      </Card>
    </div>
  )
}
