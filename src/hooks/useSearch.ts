'use client'

import { useQueryState, parseAsString } from 'nuqs'
import { useCallback, useMemo } from 'react'
import { useDebouncedCallback } from '@/hooks/use-debounced-callback'

export function useSearch() {
  // Menggunakan useQueryState untuk mengelola search parameter
  const [search, setSearch] = useQueryState(
    'search',
    parseAsString.withDefault('').withOptions({
      // Shallow routing untuk performa yang lebih baik
      shallow: false,
      // History mode untuk browser back/forward
      history: 'push',
      // Throttle untuk menghindari terlalu banyak request
      throttleMs: 300
    })
  )

  // Debounced callback untuk menghindari terlalu banyak request saat user mengetik
  const debouncedSetSearch = useDebouncedCallback(
    useCallback(async (value: string) => {
      const trimmedValue = value.trim()
      // Hanya set jika ada value yang meaningful, atau null untuk clear
      await setSearch(trimmedValue || null)
    }, [setSearch]),
    500 // Delay 500ms setelah user berhenti mengetik
  )

  // Handler untuk update search value - langsung untuk UI responsiveness
  const handleSearchChange = useCallback((value: string) => {
    // Update debounced untuk URL parameter
    debouncedSetSearch(value)
  }, [debouncedSetSearch])

  // Clear search
  const clearSearch = useCallback(async () => {
    await setSearch(null)
  }, [setSearch])

  // Check if search is active - memoized untuk performa
  const hasSearch = useMemo(() => {
    return Boolean(search && search.trim().length > 0)
  }, [search])

  // Get search value untuk display - memoized
  const getSearchValue = useCallback(() => {
    return search || ''
  }, [search])

  // Handler untuk input onChange - immediate update untuk UI
  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value
    handleSearchChange(value)
  }, [handleSearchChange])

  return {
    search,
    handleSearchChange,
    handleInputChange,
    clearSearch,
    hasSearch,
    getSearchValue,
    // Raw search untuk dikirim ke server queries
    rawSearch: search,
    // Computed values
    searchValue: search || '',
    isSearching: hasSearch
  }
}