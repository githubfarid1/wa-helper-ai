import React from "react"
import { type Customer, type Label } from "~/types"
import { Card, CardContent, CardHeader } from "./ui/card"
import { Badge } from "./ui/badge"
import { Button } from "./ui/button"
import { Star, Phone, Clock, MoreVertical } from "lucide-react"
import { formatRelativeTime, cn } from "~/utils"
import { LABEL_COLORS } from "~/types"

interface CustomerCardProps {
  customer: Customer
  labels: Label[]
  isSelected?: boolean
  onSelect?: () => void
  onToggleVIP?: () => void
  onEdit?: () => void
}

export function CustomerCard({
  customer,
  labels,
  isSelected,
  onSelect,
  onToggleVIP,
  onEdit,
}: CustomerCardProps) {
  const customerLabels = labels.filter((l) =>
    customer.labels.includes(l.id)
  )

  return (
    <Card
      className={cn(
        "cursor-pointer transition-all hover:shadow-md",
        isSelected && "ring-2 ring-primary"
      )}
      onClick={onSelect}
    >
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
              <span className="text-sm font-semibold text-primary">
                {customer.name.charAt(0).toUpperCase()}
              </span>
            </div>
            <div>
              <h3 className="font-semibold text-sm">{customer.name}</h3>
              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                <Phone className="h-3 w-3" />
                <span>{customer.phone}</span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8"
              onClick={(e) => {
                e.stopPropagation()
                onToggleVIP?.()
              }}
            >
              <Star
                className={cn(
                  "h-4 w-4",
                  customer.isVIP
                    ? "fill-yellow-400 text-yellow-400"
                    : "text-muted-foreground"
                )}
              />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8"
              onClick={(e) => {
                e.stopPropagation()
                onEdit?.()
              }}
            >
              <MoreVertical className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        {/* Labels */}
        {customerLabels.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-2">
            {customerLabels.map((label) => (
              <Badge
                key={label.id}
                variant="outline"
                className="text-xs"
                style={{
                  borderColor: LABEL_COLORS[label.color],
                  color: LABEL_COLORS[label.color],
                }}
              >
                {label.name}
              </Badge>
            ))}
          </div>
        )}

        {/* Notes Preview */}
        {customer.notes.internalRemark && (
          <p className="text-xs text-muted-foreground line-clamp-2">
            {customer.notes.internalRemark}
          </p>
        )}

        {/* Last Contacted */}
        {customer.lastContactedAt && (
          <div className="flex items-center gap-1 mt-2 text-xs text-muted-foreground">
            <Clock className="h-3 w-3" />
            <span>Last: {formatRelativeTime(customer.lastContactedAt)}</span>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
