import React, { useState, useEffect } from "react"
import { type Customer, type Label } from "~/types"
import { useCustomerStore, useLabelStore } from "~/storage"
import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card"
import { Input } from "~/components/ui/input"
import { Button } from "~/components/ui/button"
import { Badge } from "~/components/ui/badge"
import { Search, User, Phone, Tag, Star, Clock } from "lucide-react"
import { formatRelativeTime, cn } from "~/utils"
import { LABEL_COLORS } from "~/types"

export function SearchPanel() {
  const { customers, searchCustomers } = useCustomerStore()
  const { labels } = useLabelStore()

  const [query, setQuery] = useState("")
  const [results, setResults] = useState<Customer[]>([])
  const [selectedLabel, setSelectedLabel] = useState<string | null>(null)
  const [showVIPOnly, setShowVIPOnly] = useState(false)

  useEffect(() => {
    performSearch()
  }, [query, selectedLabel, showVIPOnly, customers])

  const performSearch = async () => {
    let filtered = customers

    // Text search
    if (query) {
      const lowerQuery = query.toLowerCase()
      filtered = filtered.filter(
        (c) =>
          c.name.toLowerCase().includes(lowerQuery) ||
          c.phone.includes(query) ||
          c.notes.internalRemark?.toLowerCase().includes(lowerQuery) ||
          c.notes.favoriteProduct?.toLowerCase().includes(lowerQuery)
      )
    }

    // Label filter
    if (selectedLabel) {
      filtered = filtered.filter((c) => c.labels.includes(selectedLabel))
    }

    // VIP filter
    if (showVIPOnly) {
      filtered = filtered.filter((c) => c.isVIP)
    }

    setResults(filtered)
  }

  const getLabelById = (id: string) => labels.find((l) => l.id === id)

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center gap-2">
        <Search className="h-5 w-5 text-primary" />
        <h3 className="text-sm font-semibold">Search Customers</h3>
      </div>

      {/* Search Input */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by name, phone, notes..."
          className="pl-9"
        />
      </div>

      {/* Filters */}
      <div className="space-y-2">
        <p className="text-xs font-medium text-muted-foreground">Filters</p>
        <div className="flex flex-wrap gap-1">
          <Button
            variant={showVIPOnly ? "default" : "outline"}
            size="sm"
            className="h-7 text-xs"
            onClick={() => setShowVIPOnly(!showVIPOnly)}
          >
            <Star className="h-3 w-3 mr-1" />
            VIP Only
          </Button>
          {labels.map((label) => (
            <Badge
              key={label.id}
              variant={selectedLabel === label.id ? "default" : "outline"}
              className="cursor-pointer text-xs"
              style={
                selectedLabel === label.id
                  ? {
                      backgroundColor: LABEL_COLORS[label.color],
                      borderColor: LABEL_COLORS[label.color],
                    }
                  : {
                      borderColor: LABEL_COLORS[label.color],
                      color: LABEL_COLORS[label.color],
                    }
              }
              onClick={() =>
                setSelectedLabel(
                  selectedLabel === label.id ? null : label.id
                )
              }
            >
              {label.name}
            </Badge>
          ))}
        </div>
      </div>

      {/* Results */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <p className="text-xs font-medium text-muted-foreground">
            Results
          </p>
          <Badge variant="secondary" className="text-xs">
            {results.length}
          </Badge>
        </div>

        <div className="space-y-2 max-h-[400px] overflow-y-auto">
          {results.map((customer) => {
            const customerLabels = customer.labels
              .map(getLabelById)
              .filter(Boolean) as Label[]

            return (
              <Card key={customer.id} className="cursor-pointer hover:shadow-md transition-shadow">
                <CardContent className="pt-4">
                  <div className="flex items-start gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 shrink-0">
                      <span className="text-sm font-semibold text-primary">
                        {customer.name.charAt(0).toUpperCase()}
                      </span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <h4 className="font-medium text-sm truncate">
                          {customer.name}
                        </h4>
                        {customer.isVIP && (
                          <Star className="h-3 w-3 fill-yellow-400 text-yellow-400 shrink-0" />
                        )}
                      </div>
                      {customer.phone && (
                        <p className="text-xs text-muted-foreground flex items-center gap-1">
                          <Phone className="h-3 w-3" />
                          {customer.phone}
                        </p>
                      )}
                      {customerLabels.length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-1">
                          {customerLabels.map((label) => (
                            <Badge
                              key={label.id}
                              variant="outline"
                              className="text-xs py-0"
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
                      {customer.lastContactedAt && (
                        <p className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
                          <Clock className="h-3 w-3" />
                          {formatRelativeTime(customer.lastContactedAt)}
                        </p>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            )
          })}

          {results.length === 0 && (
            <div className="flex flex-col items-center gap-2 py-8 text-muted-foreground">
              <User className="h-8 w-8" />
              <p className="text-sm">No customers found</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
