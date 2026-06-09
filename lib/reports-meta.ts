import {
  AlertTriangle,
  Lightbulb,
  Droplets,
  Trash2,
  TreePine,
  Construction,
  Dog,
  HelpCircle,
  type LucideIcon,
} from "lucide-react"

export type CategoryId =
  | "buraco"
  | "iluminacao"
  | "esgoto"
  | "lixo"
  | "vegetacao"
  | "calcada"
  | "animais"
  | "outro"

export const CATEGORIES: {
  id: CategoryId
  label: string
  description: string
  icon: LucideIcon
}[] = [
  { id: "buraco", label: "Buraco na via", description: "Buracos e crateras no asfalto", icon: Construction },
  { id: "iluminacao", label: "Iluminação", description: "Postes apagados ou danificados", icon: Lightbulb },
  { id: "esgoto", label: "Esgoto / Água", description: "Vazamentos e esgoto a céu aberto", icon: Droplets },
  { id: "lixo", label: "Lixo / Entulho", description: "Acúmulo de lixo ou descarte irregular", icon: Trash2 },
  { id: "vegetacao", label: "Vegetação", description: "Mato alto e árvores caídas", icon: TreePine },
  { id: "calcada", label: "Calçada", description: "Calçadas quebradas ou obstruídas", icon: AlertTriangle },
  { id: "animais", label: "Animais", description: "Animais abandonados ou em risco", icon: Dog },
  { id: "outro", label: "Outro", description: "Outro tipo de problema", icon: HelpCircle },
]

export function getCategory(id: string) {
  return CATEGORIES.find((c) => c.id === id) ?? CATEGORIES[CATEGORIES.length - 1]
}

export type UrgencyId = "baixa" | "media" | "alta"

export const URGENCIES: { id: UrgencyId; label: string; description: string }[] = [
  { id: "baixa", label: "Baixa", description: "Pode aguardar" },
  { id: "media", label: "Média", description: "Precisa de atenção" },
  { id: "alta", label: "Alta", description: "Risco à segurança" },
]

export type StatusId = "recebida" | "analise" | "andamento" | "resolvida"

export const STATUSES: {
  id: StatusId
  label: string
  description: string
}[] = [
  { id: "recebida", label: "Recebida", description: "Registrada no sistema" },
  { id: "analise", label: "Em análise", description: "Sendo avaliada pela equipe" },
  { id: "andamento", label: "Em andamento", description: "Reparo em execução" },
  { id: "resolvida", label: "Resolvida", description: "Problema solucionado" },
]

export function getStatus(id: string) {
  return STATUSES.find((s) => s.id === id) ?? STATUSES[0]
}

export function getUrgency(id: string) {
  return URGENCIES.find((u) => u.id === id) ?? URGENCIES[1]
}
