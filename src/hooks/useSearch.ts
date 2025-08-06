// 1. Enhanced useSearch hook with accurate loading states
// hooks/useSearch.ts (Updated)
'use client'

import { useQueryState, parseAsString } from 'nuqs'
import { useCallback, useMemo, useTransition, useState, useEffect, useRef } from 'react'
import { useDebouncedCallback } from '@/hooks/use-debounced-callback'

export function useSearch() {
  const [isPending, startTransition] = useTransition()
  const [isTyping, setIsTyping] = useState(false)
  const [lastSearchValue, setLastSearchValue] = useState('')
  const [currentInputValue, setCurrentInputValue] = useState('')
  const searchTimeoutRef = useRef<NodeJS.Timeout | undefined>(undefined)

  // Search parameter
  const [search, setSearch] = useQueryState(
    'available',
    parseAsString.withDefault('').withOptions({
      shallow: false,
      history: 'replace',
      throttleMs: 50 // Reduced for better responsiveness
    })
  )

  // Track when search value actually changes (data updated)
  useEffect(() => {
    if (search !== lastSearchValue) {
      setLastSearchValue(search || '')
      // Reset typing state when data is actually updated
      if (!isPending) {
        setIsTyping(false)
      }
    }
  }, [search, lastSearchValue, isPending])

  // Debounced search with better state tracking
  const debouncedSearch = useDebouncedCallback(
    useCallback(async (value: string) => {
      const trimmedValue = value.trim()
      
      startTransition(async () => {
        await setSearch(trimmedValue || null)
      })
    }, [setSearch]),
    300 // Keep the debounce delay
  )

  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value
    setCurrentInputValue(value)
    setIsTyping(true)
    
    // Clear existing timeout
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current)
    }
    
    // Set timeout to detect when user stops typing
    searchTimeoutRef.current = setTimeout(() => {
      // Only reset typing if the search has been processed
      if (!isPending) {
        setIsTyping(false)
      }
    }, 800) // Wait a bit longer to ensure data is processed
    
    debouncedSearch(value)
  }, [debouncedSearch, isPending])

  const clearSearch = useCallback(async () => {
    setIsTyping(true)
    setCurrentInputValue('')
    
    startTransition(async () => {
      await setSearch(null)
      setIsTyping(false)
    })
  }, [setSearch])

  // More accurate loading detection
  const isDataLoading = useMemo(() => {
    // Loading when:
    // 1. User is typing and search hasn't been processed yet
    // 2. Transition is pending
    // 3. Current input doesn't match the processed search value
    const inputValue = currentInputValue.trim()
    const searchValue = search || ''
    
    return isPending || 
           isTyping || 
           (inputValue !== searchValue && inputValue !== '')
  }, [isPending, isTyping, currentInputValue, search])

  // Computed values
  const computedValues = useMemo(() => ({
    hasSearch: Boolean(search && search.trim().length > 0),
    searchValue: search || '',
    currentInputValue,
    isLoading: isDataLoading,
    isTyping,
    isPending,
    // Helper to check if search results match current input
    isSearchSynced: currentInputValue.trim() === (search || '')
  }), [search, currentInputValue, isDataLoading, isTyping, isPending])

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current)
      }
    }
  }, [])

  return {
    ...computedValues,
    handleInputChange,
    clearSearch,
    rawSearch: search,
    startTransition,
    // Method to manually sync input with search value
    syncInput: useCallback(() => {
      setCurrentInputValue(search || '')
    }, [search])
  }
}

// 2. Enhanced room-form.tsx with focused loading indicators
