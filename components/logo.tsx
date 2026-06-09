import { MapPin } from "lucide-react"
import { cn } from "@/lib/utils"

export function Logo({
  className,
  showText = true,
}: {
  className?: string
  showText?: boolean
}) {
  return (
    <div className={cn("flex items-center gap-2", className)}>
      <div className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
        <MapPin className="size-5" />
      </div>
      {showText && (
        <span className="text-lg font-semibold tracking-tight text-foreground">
          Iputinga <span className="text-primary">Conectada</span>
        </span>
      )}
    </div>
  )
}
