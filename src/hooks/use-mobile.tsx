import * as React from 'react'

const MOBILE_BREAKPOINT = 768
const SHORT_VIEWPORT_HEIGHT = 640

function readIsMobile() {
  if (typeof window === 'undefined') return false
  return window.innerWidth < MOBILE_BREAKPOINT
}

function readIsShortViewport() {
  if (typeof window === 'undefined') return false
  return window.innerHeight < SHORT_VIEWPORT_HEIGHT
}

export function useIsMobile() {
  const [isMobile, setIsMobile] = React.useState(readIsMobile)

  React.useEffect(() => {
    const mediaQuery = window.matchMedia(`(max-width: ${MOBILE_BREAKPOINT - 1}px)`)
    const syncMobileState = () => {
      setIsMobile(readIsMobile())
    }

    mediaQuery.addEventListener('change', syncMobileState)
    syncMobileState()
    return () => mediaQuery.removeEventListener('change', syncMobileState)
  }, [])

  return isMobile
}

export function useIsShortViewport() {
  const [isShortViewport, setIsShortViewport] = React.useState(readIsShortViewport)

  React.useEffect(() => {
    const mediaQuery = window.matchMedia(`(max-height: ${SHORT_VIEWPORT_HEIGHT - 1}px)`)
    const syncShortViewport = () => {
      setIsShortViewport(readIsShortViewport())
    }

    mediaQuery.addEventListener('change', syncShortViewport)
    syncShortViewport()
    return () => mediaQuery.removeEventListener('change', syncShortViewport)
  }, [])

  return isShortViewport
}
