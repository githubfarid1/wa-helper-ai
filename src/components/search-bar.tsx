import React, { useState, useCallback } from "react"
import { Input } from "./ui/input"
import { Button } from "./ui/button"
import { Search, X, SlidersHorizontal } from "lucide-react"
import { debounce } from "~/utils"

interface SearchBarProps {
  onSearch: (query: string) => void
  placeholder?: string
  showFilters?: boolean
  onFilterClick?: () => void
}

export function SearchBar({
  onSearch,
  placeholder = "Search customers...",
  showFilters,
  onFilterClick,
}: SearchBarProps) {
  const [query, setQuery] = useState("")

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const debouncedSearch = useCallback(
    debounce((value: string) => {
      onSearch(value)
    }, 300),
    [onSearch]
  )

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value
    setQuery(value)
    debouncedSearch(value)
  }

  const handleClear = () => {
    setQuery("")
    onSearch("")
  }

  return (
    <div className="flex items-center gap-2">
      <div className="relative flex-1">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={query}
          onChange={handleChange}
          placeholder={placeholder}
          className="pl-9 pr-8"
        />
        {query && (
          <button
            onClick={handleClear}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>
      {showFilters && (
        <Button
          variant="outline"
          size="icon"
          className="h-9 w-9"
          onClick={onFilterClick}
        >
          <SlidersHorizontal className="h-4 w-4" />
        </Button>
      )}
    </div>
  )
}
