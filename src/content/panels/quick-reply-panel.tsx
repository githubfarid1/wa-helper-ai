import React, { useState } from "react"
import { type QuickReply, replaceVariables } from "~/types"
import { useQuickReplyStore } from "~/storage"
import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card"
import { Input } from "~/components/ui/input"
import { Button } from "~/components/ui/button"
import { Badge } from "~/components/ui/badge"
import { QuickReplyEditor } from "~/components/quick-reply-editor"
import { Search, Plus, MessageSquare, Edit, Trash, Send } from "lucide-react"

interface QuickReplyPanelProps {
  onInsert: (text: string) => Promise<void>
}

export function QuickReplyPanel({ onInsert }: QuickReplyPanelProps) {
  const {
    quickReplies,
    addQuickReply,
    updateQuickReply,
    deleteQuickReply,
    searchQuery,
    setSearchQuery,
    getFilteredReplies,
  } = useQuickReplyStore()

  const [showEditor, setShowEditor] = useState(false)
  const [editingReply, setEditingReply] = useState<QuickReply | null>(null)
  const [variableValues, setVariableValues] = useState<Record<string, string>>(
    {}
  )
  const [selectedReply, setSelectedReply] = useState<QuickReply | null>(null)

  const filteredReplies = getFilteredReplies()

  const handleSave = async (data: {
    shortcut: string
    title: string
    content: string
    category?: string
  }) => {
    if (editingReply) {
      await updateQuickReply(editingReply.id, data)
    } else {
      await addQuickReply(data.shortcut, data.title, data.content, data.category)
    }
    setShowEditor(false)
    setEditingReply(null)
  }

  const handleEdit = (reply: QuickReply) => {
    setEditingReply(reply)
    setShowEditor(true)
  }

  const handleDelete = async (id: string) => {
    await deleteQuickReply(id)
    if (selectedReply?.id === id) {
      setSelectedReply(null)
    }
  }

  const handleUseReply = async (reply: QuickReply) => {
    if (reply.variables.length > 0) {
      setSelectedReply(reply)
      setVariableValues({})
    } else {
      await onInsert(reply.content)
    }
  }

  const handleInsertWithVariables = async () => {
    if (!selectedReply) return
    const text = replaceVariables(selectedReply.content, variableValues)
    await onInsert(text)
    setSelectedReply(null)
    setVariableValues({})
  }

  // Group replies by category
  const groupedReplies = filteredReplies.reduce((acc, reply) => {
    const category = reply.category || "Uncategorized"
    if (!acc[category]) acc[category] = []
    acc[category].push(reply)
    return acc
  }, {} as Record<string, QuickReply[]>)

  if (showEditor) {
    return (
      <QuickReplyEditor
        reply={editingReply || undefined}
        onSave={handleSave}
        onCancel={() => {
          setShowEditor(false)
          setEditingReply(null)
        }}
      />
    )
  }

  if (selectedReply) {
    return (
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm">{selectedReply.title}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="text-xs text-muted-foreground p-2 bg-muted rounded">
            {selectedReply.content}
          </div>

          <div className="space-y-2">
            {selectedReply.variables.map((v) => (
              <div key={v.name} className="space-y-1">
                <label className="text-xs text-muted-foreground">
                  {v.placeholder}
                </label>
                <Input
                  value={variableValues[v.name] || ""}
                  onChange={(e) =>
                    setVariableValues({
                      ...variableValues,
                      [v.name]: e.target.value,
                    })
                  }
                  placeholder={`Enter ${v.name}...`}
                />
              </div>
            ))}
          </div>

          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              className="flex-1"
              onClick={() => setSelectedReply(null)}
            >
              Back
            </Button>
            <Button size="sm" className="flex-1" onClick={handleInsertWithVariables}>
              <Send className="h-4 w-4 mr-1" />
              Insert
            </Button>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold">Quick Replies</h3>
        <Button size="sm" onClick={() => setShowEditor(true)}>
          <Plus className="h-4 w-4 mr-1" />
          New
        </Button>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search templates..."
          className="pl-9"
        />
      </div>

      {/* Quick Replies List */}
      <div className="space-y-4">
        {Object.entries(groupedReplies).map(([category, replies]) => (
          <div key={category}>
            <h4 className="text-xs font-medium text-muted-foreground mb-2">
              {category}
            </h4>
            <div className="space-y-1">
              {replies.map((reply) => (
                <div
                  key={reply.id}
                  className="flex items-center justify-between p-2 rounded-lg hover:bg-muted group cursor-pointer"
                  onClick={() => handleUseReply(reply)}
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <Badge variant="secondary" className="text-xs">
                        {reply.shortcut}
                      </Badge>
                      <span className="text-sm font-medium truncate">
                        {reply.title}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground truncate mt-1">
                      {reply.content}
                    </p>
                  </div>
                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7"
                      onClick={(e) => {
                        e.stopPropagation()
                        handleEdit(reply)
                      }}
                    >
                      <Edit className="h-3 w-3" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7 text-destructive"
                      onClick={(e) => {
                        e.stopPropagation()
                        handleDelete(reply.id)
                      }}
                    >
                      <Trash className="h-3 w-3" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}

        {filteredReplies.length === 0 && (
          <div className="flex flex-col items-center gap-2 py-8 text-muted-foreground">
            <MessageSquare className="h-8 w-8" />
            <p className="text-sm">No quick replies found</p>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowEditor(true)}
            >
              Create your first template
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}
