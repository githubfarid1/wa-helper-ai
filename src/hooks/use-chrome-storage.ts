import { useState, useEffect, useCallback } from "react"

export function useChromeStorage<T>(
  key: string,
  initialValue: T
): [T, (value: T | ((prev: T) => T)) => void, boolean] {
  const [storedValue, setStoredValue] = useState<T>(initialValue)
  const [isLoading, setIsLoading] = useState(true)

  // Load from chrome storage
  useEffect(() => {
    const loadValue = async () => {
      try {
        const result = await new Promise<Record<string, T>>((resolve) => {
          chrome.storage.local.get(key, (result) => {
            resolve(result as Record<string, T>)
          })
        })
        setStoredValue(result[key] ?? initialValue)
      } catch (error) {
        console.error(`Error reading chrome storage key "${key}":`, error)
      } finally {
        setIsLoading(false)
      }
    }

    loadValue()
  }, [key, initialValue])

  // Save to chrome storage
  const setValue = useCallback(
    (value: T | ((prev: T) => T)) => {
      setStoredValue((prev) => {
        const newValue = value instanceof Function ? value(prev) : value

        chrome.storage.local.set({ [key]: newValue }).catch((error) => {
          console.error(`Error setting chrome storage key "${key}":`, error)
        })

        return newValue
      })
    },
    [key]
  )

  return [storedValue, setValue, isLoading]
}
