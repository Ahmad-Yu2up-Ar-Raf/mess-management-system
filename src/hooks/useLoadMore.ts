'use client'

import { useQueryState, parseAsInteger } from 'nuqs'
import { useCallback, useTransition, useState, useMemo } from 'react'

interface UseLoadMoreOptions {
  initialPerPage?: number
  incrementBy?: number
  paramName?: string
  maxPerPage?: number
}

export function useLoadMore({ 
  initialPerPage = 3, 
  incrementBy = 3,
  paramName = 'perPageAvailable',
  maxPerPage = 50
}: UseLoadMoreOptions = {}) {
  const [isPending, startTransition] = useTransition()
  const [isLoading, setIsLoading] = useState(false)

  // Per page parameter with validation
  const [perPage, setPerPage] = useQueryState(
    paramName,
    parseAsInteger.withDefault(initialPerPage).withOptions({
      shallow: false,
      history: 'replace', // Use replace to avoid history pollution
      throttleMs: 100
    })
  )

  // Validate and normalize perPage value
  const normalizedPerPage = useMemo(() => {
    const current = perPage || initialPerPage
    return Math.min(Math.max(current, initialPerPage), maxPerPage)
  }, [perPage, initialPerPage, maxPerPage])

  // Load more handler dengan error handling
  const loadMore = useCallback(async () => {
    if (isLoading || isPending) {
      console.log('Load more already in progress, skipping...')
      return
    }

    const newPerPage = normalizedPerPage + incrementBy
    if (newPerPage > maxPerPage) {
      console.log('Max per page reached:', maxPerPage)
      return
    }

    setIsLoading(true)
    
    try {
      await new Promise(resolve => {
        startTransition(async () => {
          try {
            await setPerPage(newPerPage)
            resolve(void 0)
          } catch (error) {
            console.error('Error in transition:', error)
            resolve(void 0)
          }
        })
      })
    } catch (error) {
      console.error('Error loading more:', error)
    } finally {
      // Add small delay to prevent rapid clicking
      setTimeout(() => setIsLoading(false), 200)
    }
  }, [setPerPage, normalizedPerPage, incrementBy, maxPerPage, isLoading, isPending])

  // Reset to initial per page
  const resetPerPage = useCallback(async () => {
    if (isLoading || isPending) return

    setIsLoading(true)
    
    try {
      await setPerPage(initialPerPage)
    } catch (error) {
      console.error('Error resetting per page:', error)
    } finally {
      setTimeout(() => setIsLoading(false), 200)
    }
  }, [setPerPage, initialPerPage, isLoading, isPending])

  // Check if can load more with better logic
  const canLoadMore = useCallback((currentCount: number, totalCount: number) => {
    const hasMoreData = currentCount < totalCount
    const notAtMaxLimit = normalizedPerPage < maxPerPage
    const notLoading = !isLoading && !isPending
    
    return hasMoreData && notAtMaxLimit && notLoading
  }, [normalizedPerPage, maxPerPage, isLoading, isPending])

  // Get remaining items that can be loaded
  const getRemainingItems = useCallback((currentCount: number, totalCount: number) => {
    return Math.max(0, totalCount - currentCount)
  }, [])

  // Calculate how many items will be loaded next
  const getNextLoadCount = useCallback((currentCount: number, totalCount: number) => {
    const remaining = getRemainingItems(currentCount, totalCount)
    return Math.min(incrementBy, remaining)
  }, [incrementBy, getRemainingItems])

  return {
    // Current state
    perPage: normalizedPerPage,
    currentPerPage: normalizedPerPage,
    
    // Actions
    loadMore,
    resetPerPage,
    
    // Helpers
    canLoadMore,
    getRemainingItems,
    getNextLoadCount,
    
    // Loading states
    isLoading: isLoading || isPending,
    isPending,
    
    // Configuration
    incrementBy,
    maxPerPage,
    initialPerPage
  }
}