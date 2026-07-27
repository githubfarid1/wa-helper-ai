import React, { useState } from "react"
import { type QuickReply, extractVariables } from "~/types"
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card"
import { Input } from "./ui/input"
import { Textarea } from "./ui/textarea"
import { Button } from "./ui/button"
import { Badge } from "./ui/badge"
import { Save, X, Variable } from "lucide-react"

interface QuickReplyEditorProps {
  reply?: QuickReply
  onSave: (data: {
    shortcut: string
    title: string
    content: string
    category?: string
  }) => void
  onCancel: () => void
}

export function QuickReplyEditor({
  reply,
  onSave,
  onCancel,
}: QuickReplyEditorProps) {
  const [shortcut, setShortcut] = useState(reply?.shortcut || "/")
  const [title, setTitle] = useState(reply?.title || "")
  const [content, setContent] = useState(reply?.content || "")
  const [category, setCategory] = useState(reply?.category || "")

  const variables = extractVariables(content)

  const handleSave = () => {
    if (!shortcut || !title || !content) return

    onSave({
      shortcut: shortcut.startsWith("/") ? shortcut : `/${shortcut}`,
      title,
      content,
      category: category || undefined,
    })
  }

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-sm">
          {reply ? "Edit Quick Reply" : "New Quick Reply"}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="space-y-2">
          <label className="text-xs font-medium text-muted-foreground">
            Shortcut
          </label>
          <Input
            value={shortcut}
            onChange={(e) => setShortcut(e.target.value)}
            placeholder="/price"
            className="text-sm"
          />
        </div>

        <div className="space-y-2">
          <label className="text-xs font-medium text-muted-foreground">
            Title
          </label>
          <Input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Price Inquiry"
            className="text-sm"
          />
        </div>

        <div className="space-y-2">
          <label className="text-xs font-medium text-muted-foreground">
            Category (optional)
          </label>
          <Input
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            placeholder="Sales"
            className="text-sm"
          />
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-xs font-medium text-muted-foreground">
              Content
            </label>
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              <Variable className="h-3 w-3" />
              <span>Use {`{{variable}}`} syntax</span>
            </div>
          </div>
          <Textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Hello {{customer}}, the price for {{product}} is {{price}}."
            rows={4}
            className="text-sm"
          />
        </div>

        {/* Variables Preview */}
        {variables.length > 0 && (
          <div className="space-y-1">
            <label className="text-xs font-medium text-muted-foreground">
              Variables detected:
            </label>
            <div className="flex flex-wrap gap-1">
              {variables.map((v) => (
                <Badge key={v} variant="secondary" className="text-xs">
                  {`{{${v}}}`}
                </Badge>
              ))}
            </div>
          </div>
        )}

        <div className="flex justify-end gap-2 pt-2">
          <Button variant="outline" size="sm" onClick={onCancel}>
            <X className="h-4 w-4 mr-1" />
            Cancel
          </Button>
          <Button size="sm" onClick={handleSave}>
            <Save className="h-4 w-4 mr-1" />
            Save
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
