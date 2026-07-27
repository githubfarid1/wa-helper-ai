import React, { useState } from "react"
import { type AIProviderType } from "~/types"
import { useSettingsStore, useCustomerStore, useLabelStore, useQuickReplyStore } from "~/storage"
import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card"
import { Input } from "~/components/ui/input"
import { Button } from "~/components/ui/button"
import { Badge } from "~/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "~/components/ui/tabs"
import {
  Settings,
  Palette,
  Sparkles,
  Download,
  Upload,
  Trash,
  Moon,
  Sun,
  Check,
} from "lucide-react"
import { ExportDialog } from "~/components/export-dialog"
import { ImportDialog } from "~/components/import-dialog"
import { storage } from "~/services/storage"

export function SettingsPanel() {
  const { theme, toggleTheme, aiSettings, updateAISettings, setActiveProvider, updateProviderConfig } =
    useSettingsStore()
  const { customers } = useCustomerStore()
  const { labels } = useLabelStore()
  const { quickReplies } = useQuickReplyStore()

  const [showExport, setShowExport] = useState(false)
  const [showImport, setShowImport] = useState(false)
  const [activeTab, setActiveTab] = useState("general")
  const [saveSuccess, setSaveSuccess] = useState(false)

  const [apiKey, setApiKey] = useState("")
  const [baseUrl, setBaseUrl] = useState("")
  const [model, setModel] = useState("")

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
    // Reload stores
    window.location.reload()
  }

  const providers: { id: AIProviderType; name: string; description: string }[] = [
    { id: "openai", name: "OpenAI", description: "GPT-4, GPT-3.5" },
    { id: "gemini", name: "Gemini", description: "Google AI" },
    { id: "anthropic", name: "Anthropic", description: "Claude" },
    { id: "openrouter", name: "OpenRouter", description: "Multi-model" },
    { id: "ollama", name: "Ollama", description: "Local LLM" },
  ]

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center gap-2">
        <Settings className="h-5 w-5 text-primary" />
        <h3 className="text-sm font-semibold">Settings</h3>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="w-full">
          <TabsTrigger value="general" className="flex-1 text-xs">
            General
          </TabsTrigger>
          <TabsTrigger value="ai" className="flex-1 text-xs">
            AI
          </TabsTrigger>
          <TabsTrigger value="data" className="flex-1 text-xs">
            Data
          </TabsTrigger>
        </TabsList>

        {/* General Settings */}
        <TabsContent value="general" className="space-y-3">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm flex items-center gap-2">
                <Palette className="h-4 w-4" />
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
                  {theme === "dark" ? "Light" : "Dark"} Mode
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm">Statistics</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Customers</span>
                <Badge variant="secondary">{customers.length}</Badge>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Labels</span>
                <Badge variant="secondary">{labels.length}</Badge>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Quick Replies</span>
                <Badge variant="secondary">{quickReplies.length}</Badge>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* AI Settings */}
        <TabsContent value="ai" className="space-y-3">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm flex items-center gap-2">
                <Sparkles className="h-4 w-4" />
                AI Provider
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="space-y-2">
                {providers.map((provider) => (
                  <div
                    key={provider.id}
                    className={`flex items-center justify-between p-2 rounded-lg cursor-pointer transition-colors ${
                      aiSettings.activeProvider === provider.id
                        ? "bg-primary/10 border border-primary"
                        : "hover:bg-muted border border-transparent"
                    }`}
                    onClick={() => setActiveProvider(provider.id)}
                  >
                    <div>
                      <p className="text-sm font-medium">{provider.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {provider.description}
                      </p>
                    </div>
                    {aiSettings.activeProvider === provider.id && (
                      <Check className="h-4 w-4 text-primary" />
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm">Provider Configuration</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="space-y-1">
                <label className="text-xs text-muted-foreground">
                  API Key
                </label>
                <Input
                  type="password"
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  placeholder="sk-..."
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs text-muted-foreground">
                  Base URL (optional)
                </label>
                <Input
                  value={baseUrl}
                  onChange={(e) => setBaseUrl(e.target.value)}
                  placeholder="https://api.openai.com/v1"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs text-muted-foreground">
                  Model
                </label>
                <Input
                  value={model}
                  onChange={(e) => setModel(e.target.value)}
                  placeholder="gpt-4"
                />
              </div>
              <Button
                className="w-full"
                size="sm"
                onClick={handleSaveProvider}
              >
                {saveSuccess ? (
                  <>
                    <Check className="h-4 w-4 mr-2" />
                    Saved!
                  </>
                ) : (
                  "Save Configuration"
                )}
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Data Settings */}
        <TabsContent value="data" className="space-y-3">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm flex items-center gap-2">
                <Download className="h-4 w-4" />
                Export Data
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Button
                className="w-full"
                variant="outline"
                size="sm"
                onClick={() => setShowExport(true)}
              >
                <Download className="h-4 w-4 mr-2" />
                Export Customers
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm flex items-center gap-2">
                <Upload className="h-4 w-4" />
                Import Data
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Button
                className="w-full"
                variant="outline"
                size="sm"
                onClick={() => setShowImport(true)}
              >
                <Upload className="h-4 w-4 mr-2" />
                Import Customers
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm flex items-center gap-2 text-destructive">
                <Trash className="h-4 w-4" />
                Danger Zone
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Button
                className="w-full"
                variant="destructive"
                size="sm"
                onClick={async () => {
                  if (
                    window.confirm(
                      "Are you sure you want to delete all data? This cannot be undone."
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

      {/* Export Dialog */}
      {showExport && (
        <ExportDialog
          customers={customers}
          labels={labels}
          onClose={() => setShowExport(false)}
        />
      )}

      {/* Import Dialog */}
      {showImport && (
        <ImportDialog
          onImport={handleImport}
          onClose={() => setShowImport(false)}
        />
      )}
    </div>
  )
}
