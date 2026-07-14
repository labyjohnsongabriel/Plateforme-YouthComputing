import { useState, useCallback } from 'react'

interface UsePaginationProps {
    totalItems: number
    itemsPerPage?: number
    initialPage?: number
}

export function usePagination({ totalItems, itemsPerPage = 10, initialPage = 1 }: UsePaginationProps) {
    const [currentPage, setCurrentPage] = useState(initialPage)
    const totalPages = Math.ceil(totalItems / itemsPerPage)

    const nextPage = useCallback(() => {
        setCurrentPage((prev) => Math.min(prev + 1, totalPages))
    }, [totalPages])

    const prevPage = useCallback(() => {
        setCurrentPage((prev) => Math.max(prev - 1, 1))
    }, [])

    const goToPage = useCallback((page: number) => {
        setCurrentPage(Math.min(Math.max(page, 1), totalPages))
    }, [totalPages])

    const startIndex = (currentPage - 1) * itemsPerPage
    const endIndex = Math.min(startIndex + itemsPerPage, totalItems)

    return {
        currentPage,
        totalPages,
        startIndex,
        endIndex,
        nextPage,
        prevPage,
        goToPage,
        hasNextPage: currentPage < totalPages,
        hasPrevPage: currentPage > 1,
    }
}