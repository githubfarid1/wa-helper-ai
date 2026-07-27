import React, { useState } from "react"
import { type Customer, type Label } from "~/types"
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card"
import { Button } from "./ui/button"
import { Download, FileJson, FileSpreadsheet, X } from "lucide-react"
import { downloadFile, toCSV, formatDate } from "~/utils"

interface ExportDialogProps {
  customers: Customer[]
  labels: Label[]
  onClose: () => void
}

export function ExportDialog({
  customers,
  labels,
  onClose,
}: ExportDialogProps) {
  const [format, setFormat] = useState<"json" | "csv">("json")

  const getLabelNames = (labelIds: string[]) => {
    return labelIds
      .map((id) => labels.find((l) => l.id === id)?.name || "")
      .filter(Boolean)
      .join(", ")
  }

  const handleExport = () => {
    if (format === "json") {
      const data = JSON.stringify(customers, null, 2)
      downloadFile(data, `wa-helper-customers-${formatDate(Date.now())}.json`)
    } else {
      const headers = [
        "Name",
        "Phone",
        "Labels",
        "VIP",
        "Favorite Product",
        "Last Order",
        "Notes",
        "Created",
      ]
      const rows = customers.map((c) => [
        c.name,
        c.phone,
        getLabelNames(c.labels),
        c.isVIP ? "Yes" : "No",
        c.notes.favoriteProduct || "",
        c.notes.lastOrder || "",
        c.notes.internalRemark || "",
        formatDate(c.createdAt),
      ])

      const csv = toCSV([headers, ...rows])
      downloadFile(
        csv,
        `wa-helper-customers-${formatDate(Date.now())}.csv`,
        "text/csv"
      )
    }
    onClose()
  }

  return (
    <Card className="w-full">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm flex items-center gap-2">
            <Download className="h-4 w-4" />
            Export Customers
          </CardTitle>
          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={onClose}>
            <X className="h-4 w-4" />
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <p className="text-xs text-muted-foreground">
          Export {customers.length} customer{customers.length !== 1 ? "s" : ""} to
          file
        </p>

        <div className="grid grid-cols-2 gap-2">
          <Button
            variant={format === "json" ? "default" : "outline"}
            size="sm"
            className="h-auto py-3"
            onClick={() => setFormat("json")}
          >
            <div className="flex flex-col items-center gap-1">
              <FileJson className="h-5 w-5" />
              <span className="text-xs">JSON</span>
            </div>
          </Button>
          <Button
            variant={format === "csv" ? "default" : "outline"}
            size="sm"
            className="h-auto py-3"
            onClick={() => setFormat("csv")}
          >
            <div className="flex flex-col items-center gap-1">
              <FileSpreadsheet className="h-5 w-5" />
              <span className="text-xs">CSV</span>
            </div>
          </Button>
        </div>

        <Button className="w-full" size="sm" onClick={handleExport}>
          <Download className="h-4 w-4 mr-2" />
          Export {format.toUpperCase()}
        </Button>
      </CardContent>
    </Card>
  )
}
