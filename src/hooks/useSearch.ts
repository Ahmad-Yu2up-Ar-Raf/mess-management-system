'use client'

import { useQueryState, parseAsString, parseAsInteger } from 'nuqs'
import { useCallback, useMemo, useTransition, useState } from 'react'
import { useDebouncedCallback } from '@/hooks/use-debounced-callback'
import { se } from 'date-fns/locale'

export function useSearch() {
  const [isPending, startTransition] = useTransition()
  const [isSearching, setIsSearching] = useState(false)

  // Search parameter
  const [search, setSearch] = useQueryState(
    'available',
    parseAsString.withDefault('').withOptions({
      shallow: false,
      history: 'replace', // Gunakan replace untuk menghindari history pollution
      throttleMs: 100 // Kurangi throttle untuk responsivitas
    })
  )

  // Debounced search dengan delay yang lebih singkat
  const debouncedSearch = useDebouncedCallback(
    useCallback(async (value: string) => {
      setIsSearching(true)
      try {
        const trimmedValue = value.trim()
        await setSearch(trimmedValue || null)
  
      } finally {
        setTimeout(() => {

          setIsSearching(false)
        }, 5000)
      }
    }, [setSearch]),
    300 // Reduce delay dari 500ms ke 300ms
  )

  // Handler untuk input change - immediate UI update
  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value
    debouncedSearch(value)
  }, [debouncedSearch])

  // Clear search
  const clearSearch = useCallback(async () => {
    setIsSearching(true)
    try {
      await setSearch(null)
    } finally {
      setIsSearching(false)
    }
  }, [setSearch])

  // Memoized computed values
  const computedValues = useMemo(() => ({
    hasSearch: Boolean(search && search.trim().length > 0),
    searchValue: search || '',
    isLoading: isPending || isSearching
  }), [search, isPending, isSearching])

  return {
    ...computedValues,
    handleInputChange,
    clearSearch,
    rawSearch: search,
    // Expose transition untuk digunakan di komponen lain
    startTransition
  }
}