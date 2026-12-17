import React, { useEffect, useState } from "react"
import {
  useSettingsStore,
  useCustomerStore,
  useLabelStore,
  useQuickReplyStore,
} from "~/storage"
import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card"
import { Input } from "~/components/ui/input"
import { Button } from "~/components/ui/button"
import { Badge } from "~/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "~/components/ui/tabs"
import {
  Settings,
  Palette,
  Users,
  Tag,
  MessageSquare,
  Download,
  Upload,
  Trash,
  Plus,
  Moon,
  Sun,
  FileJson,
  FileSpreadsheet,
} from "lucide-react"
import { QuickReplyEditor } from "~/components/quick-reply-editor"
import { storage } from "~/services/storage"
import { type LabelColor, LABEL_COLORS } from "~/types"
import { downloadFile, toCSV, formatDate, parseCSV, generateId } from "~/utils"
import "~/styles/globals.css"

export default function OptionsPage() {
  const { theme, toggleTheme } = useSettingsStore()
  const { customers, loadCustomers } = useCustomerStore()
  const { labels, loadLabels, addLabel, deleteLabel } = useLabelStore()
  const {
    quickReplies,
    loadQuickReplies,
    addQuickReply,
    deleteQuickReply,
  } = useQuickReplyStore()

  const [activeTab, setActiveTab] = useState("general")
  const [showQuickReplyEditor, setShowQuickReplyEditor] = useState(false)

  // Label form
  const [newLabelName, setNewLabelName] = useState("")
  const [newLabelColor, setNewLabelColor] = useState<LabelColor>("blue")

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    await Promise.all([
      loadCustomers(),
      loadLabels(),
      loadQuickReplies(),
    ])
  }

  const handleAddLabel = async () => {
    if (!newLabelName.trim()) return
    await addLabel(newLabelName, newLabelColor)
    setNewLabelName("")
  }

  const handleExportJSON = () => {
    const data = JSON.stringify(customers, null, 2)
    downloadFile(data, `wa-helper-customers-${formatDate(Date.now())}.json`)
  }

  const handleExportCSV = () => {
    const getLabelNames = (labelIds: string[]) => {
      return labelIds
        .map((id) => labels.find((l) => l.id === id)?.name || "")
        .filter(Boolean)
        .join(", ")
    }

    const headers = ["Name", "Phone", "Labels", "VIP", "Favorite Product", "Last Order", "Notes", "Created"]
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
    downloadFile(csv, `wa-helper-customers-${formatDate(Date.now())}.csv`, "text/csv")
  }

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = async (event) => {
      try {
        const content = event.target?.result as string

        if (file.name.endsWith(".json")) {
          const data = JSON.parse(content)
          const imported = Array.isArray(data) ? data : [data]
          for (const customer of imported) {
            await storage.saveCustomer({
              id: customer.id || generateId(),
              phone: customer.phone || "",
              name: customer.name || "Unknown",
              labels: customer.labels || [],
              notes: customer.notes || { customFields: {} },
              createdAt: customer.createdAt || Date.now(),
              updatedAt: customer.updatedAt || Date.now(),
              isVIP: customer.isVIP || false,
            })
          }
        } else if (file.name.endsWith(".csv")) {
          const rows = parseCSV(content)
          if (rows.length < 2) return

          const headers = rows[0].map((h) => h.toLowerCase())
          for (let i = 1; i < rows.length; i++) {
            const row = rows[i]
            const customer: any = {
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
              await storage.saveCustomer(customer)
            }
          }
        }

        await loadCustomers()
      } catch (err) {
        console.error("Import failed:", err)
      }
    }
    reader.readAsText(file)
  }

  return (
    <div className="min-h-screen bg-background p-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex items-center gap-3 mb-8">
          <h1 className="text-2xl font-bold">WA Helper Settings</h1>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="w-full justify-start mb-6">
            <TabsTrigger value="general" className="gap-2">
              <Settings className="h-4 w-4" />
              General
            </TabsTrigger>
            <TabsTrigger value="labels" className="gap-2">
              <Tag className="h-4 w-4" />
              Labels
            </TabsTrigger>
            <TabsTrigger value="templates" className="gap-2">
              <MessageSquare className="h-4 w-4" />
              Templates
            </TabsTrigger>
            <TabsTrigger value="data" className="gap-2">
              <Download className="h-4 w-4" />
              Data
            </TabsTrigger>
          </TabsList>

          {/* General Settings */}
          <TabsContent value="general" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Palette className="h-5 w-5" />
                  Appearance
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    {theme === "dark" ? (
                      <Moon className="h-4 w-4" />
                    ) : (
                      <Sun className="h-4 w-4" />
                    )}
                    <span className="text-sm">Theme</span>
                  </div>
                  <Button variant="outline" size="sm" onClick={toggleTheme}>
                    Switch to {theme === "dark" ? "Light" : "Dark"} Mode
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Statistics</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-3 gap-4">
                  <div className="text-center p-4 bg-muted rounded-lg">
                    <Users className="h-8 w-8 mx-auto mb-2 text-primary" />
                    <p className="text-2xl font-bold">{customers.length}</p>
                    <p className="text-sm text-muted-foreground">Customers</p>
                  </div>
                  <div className="text-center p-4 bg-muted rounded-lg">
                    <Tag className="h-8 w-8 mx-auto mb-2 text-primary" />
                    <p className="text-2xl font-bold">{labels.length}</p>
                    <p className="text-sm text-muted-foreground">Labels</p>
                  </div>
                  <div className="text-center p-4 bg-muted rounded-lg">
                    <MessageSquare className="h-8 w-8 mx-auto mb-2 text-primary" />
                    <p className="text-2xl font-bold">{quickReplies.length}</p>
                    <p className="text-sm text-muted-foreground">Templates</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Labels Settings */}
          <TabsContent value="labels" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Tag className="h-5 w-5" />
                  Manage Labels
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex gap-2">
                  <Input
                    value={newLabelName}
                    onChange={(e) => setNewLabelName(e.target.value)}
                    placeholder="Label name"
                    className="flex-1"
                  />
                  <select
                    value={newLabelColor}
                    onChange={(e) =>
                      setNewLabelColor(e.target.value as LabelColor)
                    }
                    className="px-3 py-2 border rounded-md"
                  >
                    {Object.entries(LABEL_COLORS).map(([color]) => (
                      <option key={color} value={color}>
                        {color}
                      </option>
                    ))}
                  </select>
                  <Button onClick={handleAddLabel}>
                    <Plus className="h-4 w-4 mr-2" />
                    Add
                  </Button>
                </div>

                <div className="space-y-2">
                  {labels.map((label) => (
                    <div
                      key={label.id}
                      className="flex items-center justify-between p-3 rounded-lg border"
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className="w-4 h-4 rounded-full"
                          style={{
                            backgroundColor: LABEL_COLORS[label.color],
                          }}
                        />
                        <span className="font-medium">{label.name}</span>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-destructive"
                        onClick={() => deleteLabel(label.id)}
                      >
                        <Trash className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Templates Settings */}
          <TabsContent value="templates" className="space-y-6">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2">
                    <MessageSquare className="h-5 w-5" />
                    Quick Reply Templates
                  </CardTitle>
                  <Button onClick={() => setShowQuickReplyEditor(true)}>
                    <Plus className="h-4 w-4 mr-2" />
                    New Template
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                {showQuickReplyEditor ? (
                  <QuickReplyEditor
                    onSave={async (data) => {
                      await addQuickReply(
                        data.shortcut,
                        data.title,
                        data.content,
                        data.category
                      )
                      setShowQuickReplyEditor(false)
                    }}
                    onCancel={() => setShowQuickReplyEditor(false)}
                  />
                ) : (
                  <div className="space-y-2">
                    {quickReplies.map((reply) => (
                      <div
                        key={reply.id}
                        className="flex items-center justify-between p-3 rounded-lg border"
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <Badge variant="secondary">{reply.shortcut}</Badge>
                            <span className="font-medium">{reply.title}</span>
                          </div>
                          <p className="text-sm text-muted-foreground mt-1 truncate">
                            {reply.content}
                          </p>
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-destructive"
                          onClick={() => deleteQuickReply(reply.id)}
                        >
                          <Trash className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}

                    {quickReplies.length === 0 && (
                      <div className="text-center py-8 text-muted-foreground">
                        <MessageSquare className="h-12 w-12 mx-auto mb-2" />
                        <p>No templates yet</p>
                        <Button
                          variant="outline"
                          className="mt-4"
                          onClick={() => setShowQuickReplyEditor(true)}
                        >
                          Create your first template
                        </Button>
                      </div>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Data Settings */}
          <TabsContent value="data" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Download className="h-5 w-5" />
                  Export & Import
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <Button
                    variant="outline"
                    className="h-24"
                    onClick={handleExportJSON}
                  >
                    <div className="flex flex-col items-center gap-2">
                      <FileJson className="h-6 w-6" />
                      <span>Export JSON</span>
                    </div>
                  </Button>
                  <Button
                    variant="outline"
                    className="h-24"
                    onClick={handleExportCSV}
                  >
                    <div className="flex flex-col items-center gap-2">
                      <FileSpreadsheet className="h-6 w-6" />
                      <span>Export CSV</span>
                    </div>
                  </Button>
                </div>

                <div>
                  <input
                    type="file"
                    accept=".json,.csv"
                    onChange={handleImport}
                    className="hidden"
                    id="import-file"
                  />
                  <Button
                    variant="outline"
                    className="w-full"
                    onClick={() => document.getElementById("import-file")?.click()}
                  >
                    <Upload className="h-4 w-4 mr-2" />
                    Import Customers
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card className="border-destructive">
              <CardHeader>
                <CardTitle className="text-destructive flex items-center gap-2">
                  <Trash className="h-5 w-5" />
                  Danger Zone
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground mb-4">
                  This will permanently delete all your data including
                  customers, labels, and templates.
                </p>
                <Button
                  variant="destructive"
                  onClick={async () => {
                    if (
                      window.confirm(
                        "Are you sure? This action cannot be undone."
                      )
                    ) {
                      await storage.clearAll()
                      window.location.reload()
                    }
                  }}
                >
                  <Trash className="h-4 w-4 mr-2" />
                  Delete All Data
                </Button>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
