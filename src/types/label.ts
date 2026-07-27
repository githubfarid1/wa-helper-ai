export interface Label {
  id: string
  name: string
  color: LabelColor
  createdAt: number
}

export type LabelColor =
  | "red"
  | "orange"
  | "yellow"
  | "green"
  | "blue"
  | "purple"
  | "pink"
  | "gray"

export const LABEL_COLORS: Record<LabelColor, string> = {
  red: "#EF4444",
  orange: "#F97316",
  yellow: "#EAB308",
  green: "#22C55E",
  blue: "#3B82F6",
  purple: "#A855F7",
  pink: "#EC4899",
  gray: "#6B7280",
}

export const DEFAULT_LABELS: Omit<Label, "id" | "createdAt">[] = [
  { name: "VIP", color: "yellow" },
  { name: "Prospect", color: "blue" },
  { name: "Paid", color: "green" },
  { name: "Unpaid", color: "red" },
  { name: "Reseller", color: "purple" },
  { name: "Repeat Customer", color: "orange" },
]
