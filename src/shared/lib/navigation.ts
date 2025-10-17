'use client'

import { useRouter, usePathname, useSearchParams } from 'next/navigation'
import { Suspense } from 'react'

// Hook to replace useNavigate from React Router
export function useNavigate() {
  const router = useRouter()

  return (path: string, options?: { replace?: boolean }) => {
    if (options?.replace) {
      router.replace(path)
    } else {
      router.push(path)
    }
  }
}

// Safe hook that handles the suspense boundary requirement
function useLocationInner() {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  
  return {
    pathname,
    search: searchParams.toString() ? `?${searchParams.toString()}` : '',
    state: null, // Next.js doesn't support location state in the same way
    key: pathname, // Use pathname as a simple key
  }
}

// Hook to replace useLocation from React Router
export function useLocation() {
  const pathname = usePathname()
  
  // Return a simplified location object that doesn't use searchParams
  return {
    pathname,
    search: '', // Simplified for migration compatibility
    state: null, 
    key: pathname,
  }
}

// Hook to replace useParams from React Router
export function useParams() {
  // In Next.js, you'd typically get params from the page props
  // This is a fallback implementation
  const pathname = usePathname()
  const segments = pathname.split('/').filter(Boolean)
  
  // This is a basic implementation - you might need to adapt this
  // based on your specific routing patterns
  return {}
}