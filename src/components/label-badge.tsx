import React from "react"
import { type Label, LABEL_COLORS } from "~/types"
import { Badge } from "./ui/badge"
import { X } from "lucide-react"
import { cn } from "~/utils"

interface LabelBadgeProps {
  label: Label
  onRemove?: () => void
  className?: string
}

export function LabelBadge({ label, onRemove, className }: LabelBadgeProps) {
  return (
    <Badge
      variant="outline"
      className={cn("gap-1 text-xs", className)}
      style={{
        borderColor: LABEL_COLORS[label.color],
        color: LABEL_COLORS[label.color],
        backgroundColor: `${LABEL_COLORS[label.color]}10`,
      }}
    >
      {label.name}
      {onRemove && (
        <button
          onClick={(e) => {
            e.stopPropagation()
            onRemove()
          }}
          className="ml-1 rounded-full hover:bg-black/10"
        >
          <X className="h-3 w-3" />
        </button>
      )}
    </Badge>
  )
}
