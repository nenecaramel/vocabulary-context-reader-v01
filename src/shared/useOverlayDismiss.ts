import { useEffect, useRef } from 'react'

export function useOverlayDismiss<T extends HTMLElement>(onClose: () => void) {
  const overlayRef = useRef<T>(null)
  const onCloseRef = useRef(onClose)
  onCloseRef.current = onClose

  useEffect(() => {
    const previousActive = document.activeElement as HTMLElement | null
    const previousBodyStyle = document.body.style.cssText
    const scrollY = window.scrollY
    const isMobile = window.matchMedia?.('(max-width: 640px)').matches ?? false

    if (isMobile) {
      document.body.style.position = 'fixed'
      document.body.style.top = `-${scrollY}px`
      document.body.style.left = '0'
      document.body.style.right = '0'
      document.body.style.width = '100%'
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = 'hidden'
    }

    const focusFirstControl = window.setTimeout(() => {
      overlayRef.current?.querySelector<HTMLElement>('input, button, [tabindex="0"]')?.focus({ preventScroll: true })
    }, 0)

    function getFocusableElements() {
      return Array.from(overlayRef.current?.querySelectorAll<HTMLElement>('a[href], button:not(:disabled), input:not(:disabled), textarea:not(:disabled), select:not(:disabled), [tabindex="0"]') ?? [])
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        event.preventDefault()
        onCloseRef.current()
        return
      }
      if (event.key !== 'Tab') return
      const focusable = getFocusableElements()
      if (focusable.length === 0) return
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus({ preventScroll: true })
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus({ preventScroll: true })
      }
    }

    function handlePointerDown(event: PointerEvent) {
      if (overlayRef.current && !overlayRef.current.contains(event.target as Node)) onCloseRef.current()
    }

    document.addEventListener('keydown', handleKeyDown)
    document.addEventListener('pointerdown', handlePointerDown)
    return () => {
      window.clearTimeout(focusFirstControl)
      document.removeEventListener('keydown', handleKeyDown)
      document.removeEventListener('pointerdown', handlePointerDown)
      document.body.style.cssText = previousBodyStyle
      if (isMobile) window.scrollTo({ top: scrollY, left: 0, behavior: 'auto' })
      previousActive?.focus({ preventScroll: true })
    }
  }, [])

  return overlayRef
}
