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
  Sparkles,
  Users,
  Tag,
  MessageSquare,
  Download,
  Upload,
  Trash,
  Save,
  Plus,
  Edit,
  X,
  Check,
} from "lucide-react"
import { ExportDialog } from "~/components/export-dialog"
import { ImportDialog } from "~/components/import-dialog"
import { QuickReplyEditor } from "~/components/quick-reply-editor"
import { storage } from "~/services/storage"
import { type AIProviderType, type LabelColor, LABEL_COLORS } from "~/types"
import "~/styles/globals.css"

export default function OptionsPage() {
  const { theme, toggleTheme, aiSettings, setActiveProvider, updateProviderConfig } =
    useSettingsStore()
  const { customers, loadCustomers } = useCustomerStore()
  const { labels, loadLabels, addLabel, deleteLabel } = useLabelStore()
  const {
    quickReplies,
    loadQuickReplies,
    addQuickReply,
    deleteQuickReply,
  } = useQuickReplyStore()

  const [activeTab, setActiveTab] = useState("general")
  const [showExport, setShowExport] = useState(false)
  const [showImport, setShowImport] = useState(false)
  const [showQuickReplyEditor, setShowQuickReplyEditor] = useState(false)

  // Label form
  const [newLabelName, setNewLabelName] = useState("")
  const [newLabelColor, setNewLabelColor] = useState<LabelColor>("blue")

  // AI Provider form
  const [apiKey, setApiKey] = useState("")
  const [baseUrl, setBaseUrl] = useState("")
  const [model, setModel] = useState("")
  const [saveSuccess, setSaveSuccess] = useState(false)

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

  const handleSaveProvider = async () => {
    const provider = aiSettings.activeProvider
    await updateProviderConfig(provider, {
      apiKey: apiKey || undefined,
      baseUrl: baseUrl || undefined,
      model: model || undefined,
    })
    setSaveSuccess(true)
    setTimeout(() => setSaveSuccess(false), 2000)
  }

  const handleImport = async (importedCustomers: any[]) => {
    for (const customer of importedCustomers) {
      await storage.saveCustomer(customer)
    }
    await loadCustomers()
  }

  const providers: { id: AIProviderType; name: string; description: string }[] = [
    { id: "openai", name: "OpenAI", description: "GPT-4, GPT-3.5" },
    { id: "gemini", name: "Gemini", description: "Google AI" },
    { id: "anthropic", name: "Anthropic", description: "Claude" },
    { id: "openrouter", name: "OpenRouter", description: "Multi-model" },
    { id: "ollama", name: "Ollama", description: "Local LLM" },
  ]

  return (
    <div className="min-h-screen bg-background p-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex items-center gap-3 mb-8">
          <Sparkles className="h-8 w-8 text-primary" />
          <div>
            <h1 className="text-2xl font-bold">WA Helper AI Settings</h1>
            <p className="text-sm text-muted-foreground">
              Manage your extension preferences
            </p>
          </div>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="w-full justify-start mb-6">
            <TabsTrigger value="general" className="gap-2">
              <Settings className="h-4 w-4" />
              General
            </TabsTrigger>
            <TabsTrigger value="ai" className="gap-2">
              <Sparkles className="h-4 w-4" />
              AI Providers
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
                  <div>
                    <p className="font-medium">Theme</p>
                    <p className="text-sm text-muted-foreground">
                      Choose light or dark mode
                    </p>
                  </div>
                  <Button variant="outline" onClick={toggleTheme}>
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

          {/* AI Provider Settings */}
          <TabsContent value="ai" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Sparkles className="h-5 w-5" />
                  AI Provider
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  {providers.map((provider) => (
                    <div
                      key={provider.id}
                      className={`p-4 rounded-lg cursor-pointer transition-all ${
                        aiSettings.activeProvider === provider.id
                          ? "bg-primary/10 border-2 border-primary"
                          : "border-2 border-transparent hover:border-muted-foreground/20"
                      }`}
                      onClick={() => setActiveProvider(provider.id)}
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-medium">{provider.name}</p>
                          <p className="text-sm text-muted-foreground">
                            {provider.description}
                          </p>
                        </div>
                        {aiSettings.activeProvider === provider.id && (
                          <Check className="h-5 w-5 text-primary" />
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Provider Configuration</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">API Key</label>
                  <Input
                    type="password"
                    value={apiKey}
                    onChange={(e) => setApiKey(e.target.value)}
                    placeholder="Enter your API key"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">
                    Base URL (optional)
                  </label>
                  <Input
                    value={baseUrl}
                    onChange={(e) => setBaseUrl(e.target.value)}
                    placeholder="https://api.openai.com/v1"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Model</label>
                  <Input
                    value={model}
                    onChange={(e) => setModel(e.target.value)}
                    placeholder="gpt-4"
                  />
                </div>
                <Button onClick={handleSaveProvider}>
                  {saveSuccess ? (
                    <>
                      <Check className="h-4 w-4 mr-2" />
                      Saved!
                    </>
                  ) : (
                    <>
                      <Save className="h-4 w-4 mr-2" />
                      Save Configuration
                    </>
                  )}
                </Button>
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
                    {Object.entries(LABEL_COLORS).map(([color, hex]) => (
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
                    onClick={() => setShowExport(true)}
                  >
                    <div className="flex flex-col items-center gap-2">
                      <Download className="h-6 w-6" />
                      <span>Export Data</span>
                    </div>
                  </Button>
                  <Button
                    variant="outline"
                    className="h-24"
                    onClick={() => setShowImport(true)}
                  >
                    <div className="flex flex-col items-center gap-2">
                      <Upload className="h-6 w-6" />
                      <span>Import Data</span>
                    </div>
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
                  customers, labels, templates, and settings.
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

      {/* Dialogs */}
      {showExport && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <ExportDialog
            customers={customers}
            labels={labels}
            onClose={() => setShowExport(false)}
          />
        </div>
      )}

      {showImport && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <ImportDialog
            onImport={handleImport}
            onClose={() => setShowImport(false)}
          />
        </div>
      )}
    </div>
  )
}
