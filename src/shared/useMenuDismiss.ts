import { useEffect, useRef } from 'react'

export function useMenuDismiss<T extends HTMLElement>(onClose: () => void) {
  const menuRef = useRef<T>(null)
  const onCloseRef = useRef(onClose)
  onCloseRef.current = onClose

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key !== 'Escape') return
      event.preventDefault()
      onCloseRef.current()
    }

    function handlePointerDown(event: PointerEvent) {
      const menu = menuRef.current
      if (menu && !menu.contains(event.target as Node)) onCloseRef.current()
    }

    document.addEventListener('keydown', handleKeyDown)
    document.addEventListener('pointerdown', handlePointerDown)
    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      document.removeEventListener('pointerdown', handlePointerDown)
    }
  }, [])

  return menuRef
}
