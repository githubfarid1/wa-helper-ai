import React, { useState } from "react"
import { type ChatInfo } from "~/services/whatsapp"
import { type Customer, type CustomerNote } from "~/types"
import { useCustomerStore, useLabelStore } from "~/storage"
import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card"
import { Input } from "~/components/ui/input"
import { Textarea } from "~/components/ui/textarea"
import { Button } from "~/components/ui/button"
import { LabelBadge } from "~/components/label-badge"
import {
  User,
  Phone,
  Star,
  Save,
  Plus,
  X,
  Tag,
} from "lucide-react"
import { LABEL_COLORS } from "~/types"

interface CustomerPanelProps {
  chat: ChatInfo
}

export function CustomerPanel({ chat }: CustomerPanelProps) {
  const {
    customers,
    isLoading,
    addCustomer,
    updateNotes,
    toggleVIP,
    addLabel,
    removeLabel,
  } = useCustomerStore()
  const { labels, isLoading: labelsLoading } = useLabelStore()

  const [isEditing, setIsEditing] = useState(false)
  const [showLabelPicker, setShowLabelPicker] = useState(false)
  const [notes, setNotes] = useState<CustomerNote>({ customFields: {} })

  // Find customer directly from store (no cached state)
  const customer = customers.find((c) => {
    if (chat.contactPhone && c.phone === chat.contactPhone) return true
    if (c.name === chat.contactName && chat.contactName) return true
    return false
  })

  // Show loading while store is initializing
  if (isLoading || labelsLoading) {
    return (
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col items-center gap-3 text-center">
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
            <p className="text-sm text-muted-foreground">Memuat data...</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  const handleCreateCustomer = async () => {
    const newCustomer = await addCustomer(chat.contactPhone, chat.contactName)
    setIsEditing(true)
    setNotes(newCustomer.notes)
  }

  const handleSaveNotes = async () => {
    if (!customer) return
    await updateNotes(customer.id, notes)
    setIsEditing(false)
  }

  const handleToggleVIP = async () => {
    if (!customer) return
    await toggleVIP(customer.id)
  }

  const handleAddLabel = async (labelId: string) => {
    if (!customer) return
    await addLabel(customer.id, labelId)
    setShowLabelPicker(false)
  }

  const handleRemoveLabel = async (labelId: string) => {
    if (!customer) return
    await removeLabel(customer.id, labelId)
  }

  const customerLabels = customer
    ? labels.filter((l) => customer.labels.includes(l.id))
    : []

  const availableLabels = customer
    ? labels.filter((l) => !customer.labels.includes(l.id))
    : labels

  // No chat detected
  if (!chat.contactName) {
    return (
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col items-center gap-3 text-center">
            <User className="h-12 w-12 text-muted-foreground" />
            <p className="text-sm text-muted-foreground">
              Pilih chat di WhatsApp
            </p>
          </div>
        </CardContent>
      </Card>
    )
  }

  // Customer not found in store
  if (!customer) {
    return (
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col items-center gap-3 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-muted">
              <span className="text-xl font-semibold">
                {chat.contactName.charAt(0).toUpperCase()}
              </span>
            </div>
            <div>
              <p className="font-medium">{chat.contactName}</p>
              {chat.contactPhone && (
                <p className="text-xs text-muted-foreground flex items-center gap-1 justify-center mt-1">
                  <Phone className="h-3 w-3" />
                  {chat.contactPhone}
                </p>
              )}
            </div>
            <p className="text-sm text-muted-foreground">
              Belum ada data customer
            </p>
            <Button onClick={handleCreateCustomer}>
              <Plus className="h-4 w-4 mr-2" />
              Tambah Customer
            </Button>
          </div>
        </CardContent>
      </Card>
    )
  }

  // Customer found - show details
  return (
    <div className="space-y-4">
      {/* Customer Header */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
                <span className="text-lg font-semibold text-primary">
                  {customer.name.charAt(0).toUpperCase()}
                </span>
              </div>
              <div>
                <CardTitle className="text-base">{customer.name}</CardTitle>
                {customer.phone && (
                  <p className="text-xs text-muted-foreground flex items-center gap-1">
                    <Phone className="h-3 w-3" />
                    {customer.phone}
                  </p>
                )}
              </div>
            </div>
            <Button
              variant="ghost"
              size="icon"
              className="h-9 w-9"
              onClick={handleToggleVIP}
            >
              <Star
                className={`h-5 w-5 ${
                  customer.isVIP
                    ? "fill-yellow-400 text-yellow-400"
                    : "text-muted-foreground"
                }`}
              />
            </Button>
          </div>
        </CardHeader>
        <CardContent className="pt-0">
          {/* Labels */}
          <div className="flex flex-wrap gap-1 mb-3">
            {customerLabels.map((label) => (
              <LabelBadge
                key={label.id}
                label={label}
                onRemove={() => handleRemoveLabel(label.id)}
              />
            ))}
            <Button
              variant="outline"
              size="sm"
              className="h-6 text-xs"
              onClick={() => setShowLabelPicker(!showLabelPicker)}
            >
              <Tag className="h-3 w-3 mr-1" />
              Label
            </Button>
          </div>

          {/* Label Picker */}
          {showLabelPicker && availableLabels.length > 0 && (
            <div className="flex flex-wrap gap-1 mb-3 p-2 bg-muted rounded-lg">
              {availableLabels.map((label) => (
                <Button
                  key={label.id}
                  variant="outline"
                  size="sm"
                  className="h-6 text-xs"
                  style={{
                    borderColor: LABEL_COLORS[label.color],
                    color: LABEL_COLORS[label.color],
                  }}
                  onClick={() => handleAddLabel(label.id)}
                >
                  {label.name}
                </Button>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Notes Section */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm">Catatan Customer</CardTitle>
            {!isEditing ? (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setNotes(customer.notes)
                  setIsEditing(true)
                }}
              >
                Edit
              </Button>
            ) : (
              <div className="flex gap-1">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setIsEditing(false)}
                >
                  <X className="h-4 w-4" />
                </Button>
                <Button size="sm" onClick={handleSaveNotes}>
                  <Save className="h-4 w-4 mr-1" />
                  Simpan
                </Button>
              </div>
            )}
          </div>
        </CardHeader>
        <CardContent className="pt-0 space-y-3">
          {isEditing ? (
            <>
              <div className="space-y-1">
                <label className="text-xs text-muted-foreground">
                  Produk Favorit
                </label>
                <Input
                  value={notes.favoriteProduct || ""}
                  onChange={(e) =>
                    setNotes({ ...notes, favoriteProduct: e.target.value })
                  }
                  placeholder="Contoh: iPhone 15 Pro"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs text-muted-foreground">
                  Order Terakhir
                </label>
                <Input
                  value={notes.lastOrder || ""}
                  onChange={(e) =>
                    setNotes({ ...notes, lastOrder: e.target.value })
                  }
                  placeholder="Contoh: Order #1234"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs text-muted-foreground">
                  Preferensi Pengiriman
                </label>
                <Input
                  value={notes.shippingPreference || ""}
                  onChange={(e) =>
                    setNotes({ ...notes, shippingPreference: e.target.value })
                  }
                  placeholder="Contoh: Express, JNE"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs text-muted-foreground">
                  Catatan Internal
                </label>
                <Textarea
                  value={notes.internalRemark || ""}
                  onChange={(e) =>
                    setNotes({ ...notes, internalRemark: e.target.value })
                  }
                  placeholder="Tambahkan catatan tentang customer ini..."
                  rows={3}
                />
              </div>
            </>
          ) : (
            <div className="space-y-2 text-sm">
              {customer.notes.favoriteProduct && (
                <div>
                  <span className="text-muted-foreground">Favorit:</span>{" "}
                  {customer.notes.favoriteProduct}
                </div>
              )}
              {customer.notes.lastOrder && (
                <div>
                  <span className="text-muted-foreground">Order Terakhir:</span>{" "}
                  {customer.notes.lastOrder}
                </div>
              )}
              {customer.notes.shippingPreference && (
                <div>
                  <span className="text-muted-foreground">Pengiriman:</span>{" "}
                  {customer.notes.shippingPreference}
                </div>
              )}
              {customer.notes.internalRemark && (
                <div>
                  <span className="text-muted-foreground">Catatan:</span>{" "}
                  {customer.notes.internalRemark}
                </div>
              )}
              {!customer.notes.favoriteProduct &&
                !customer.notes.lastOrder &&
                !customer.notes.shippingPreference &&
                !customer.notes.internalRemark && (
                  <p className="text-muted-foreground text-xs">
                    Belum ada catatan
                  </p>
                )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
