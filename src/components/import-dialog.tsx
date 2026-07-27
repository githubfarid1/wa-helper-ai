import React, { useState, useRef } from "react"
import { type Customer } from "~/types"
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card"
import { Button } from "./ui/button"
import { Upload, FileJson, FileSpreadsheet, X, AlertCircle } from "lucide-react"
import { generateId, parseCSV } from "~/utils"

interface ImportDialogProps {
  onImport: (customers: Customer[]) => void
  onClose: () => void
}

export function ImportDialog({ onImport, onClose }: ImportDialogProps) {
  const [error, setError] = useState<string | null>(null)
  const [preview, setPreview] = useState<Customer[]>([])
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setError(null)
    setPreview([])

    const reader = new FileReader()
    reader.onload = (event) => {
      try {
        const content = event.target?.result as string

        if (file.name.endsWith(".json")) {
          const data = JSON.parse(content)
          const customers = Array.isArray(data) ? data : [data]
          const validated = validateCustomers(customers)
          setPreview(validated)
        } else if (file.name.endsWith(".csv")) {
          const rows = parseCSV(content)
          const customers = parseCSVToCustomers(rows)
          setPreview(customers)
        } else {
          setError("Unsupported file format. Use JSON or CSV.")
        }
      } catch (err) {
        setError("Failed to parse file. Please check the format.")
      }
    }
    reader.readAsText(file)
  }

  const validateCustomers = (data: unknown[]): Customer[] => {
    return data.map((item: any) => ({
      id: item.id || generateId(),
      phone: item.phone || "",
      name: item.name || "Unknown",
      labels: item.labels || [],
      notes: item.notes || { customFields: {} },
      createdAt: item.createdAt || Date.now(),
      updatedAt: item.updatedAt || Date.now(),
      isVIP: item.isVIP || false,
    }))
  }

  const parseCSVToCustomers = (rows: string[][]): Customer[] => {
    if (rows.length < 2) return []

    const headers = rows[0].map((h) => h.toLowerCase())
    const customers: Customer[] = []

    for (let i = 1; i < rows.length; i++) {
      const row = rows[i]
      const customer: Customer = {
        id: generateId(),
        name: "",
        phone: "",
        labels: [],
        notes: { customFields: {} },
        createdAt: Date.now(),
        updatedAt: Date.now(),
        isVIP: false,
      }

      headers.forEach((header, index) => {
        const value = row[index] || ""
        if (header.includes("name")) customer.name = value
        if (header.includes("phone")) customer.phone = value
        if (header.includes("vip")) customer.isVIP = value.toLowerCase() === "yes"
        if (header.includes("notes")) customer.notes.internalRemark = value
      })

      if (customer.name || customer.phone) {
        customers.push(customer)
      }
    }

    return customers
  }

  const handleImport = () => {
    if (preview.length === 0) return
    onImport(preview)
    onClose()
  }

  return (
    <Card className="w-full">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm flex items-center gap-2">
            <Upload className="h-4 w-4" />
            Import Customers
          </CardTitle>
          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={onClose}>
            <X className="h-4 w-4" />
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <div
          className="border-2 border-dashed rounded-lg p-6 text-center cursor-pointer hover:border-primary/50 transition-colors"
          onClick={() => fileInputRef.current?.click()}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept=".json,.csv"
            onChange={handleFileSelect}
            className="hidden"
          />
          <div className="flex flex-col items-center gap-2">
            <div className="flex gap-2 text-muted-foreground">
              <FileJson className="h-6 w-6" />
              <FileSpreadsheet className="h-6 w-6" />
            </div>
            <p className="text-sm text-muted-foreground">
              Click to select JSON or CSV file
            </p>
          </div>
        </div>

        {error && (
          <div className="flex items-center gap-2 text-xs text-destructive">
            <AlertCircle className="h-4 w-4" />
            <span>{error}</span>
          </div>
        )}

        {preview.length > 0 && (
          <div className="space-y-2">
            <p className="text-xs text-muted-foreground">
              {preview.length} customer{preview.length !== 1 ? "s" : ""} found
            </p>
            <div className="max-h-32 overflow-y-auto space-y-1">
              {preview.slice(0, 5).map((customer) => (
                <div
                  key={customer.id}
                  className="text-xs p-2 bg-muted rounded"
                >
                  {customer.name} - {customer.phone}
                </div>
              ))}
              {preview.length > 5 && (
                <p className="text-xs text-muted-foreground text-center">
                  ...and {preview.length - 5} more
                </p>
              )}
            </div>
          </div>
        )}

        <Button
          className="w-full"
          size="sm"
          onClick={handleImport}
          disabled={preview.length === 0}
        >
          <Upload className="h-4 w-4 mr-2" />
          Import {preview.length} Customer{preview.length !== 1 ? "s" : ""}
        </Button>
      </CardContent>
    </Card>
  )
}
