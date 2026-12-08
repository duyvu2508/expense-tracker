import { create } from 'zustand'

export type ToastType = 'success' | 'error' | 'info'

export type Toast = {
  id: number
  type: ToastType
  message: string
}

type ToastState = { toasts: Toast[] }

const TOAST_DURATION_MS = 3200
const MAX_VISIBLE_TOASTS = 3

const useToastStore = create<ToastState>()(() => ({ toasts: [] }))

let nextId = 1

export function dismissToast(id: number) {
  useToastStore.setState((s) => ({
    toasts: s.toasts.filter((t) => t.id !== id)
  }))
}

/** Fire-and-forget feedback; callable from anywhere (mutations, stores, screens). */
export function showToast(message: string, type: ToastType = 'info') {
  const id = nextId++
  useToastStore.setState((s) => ({
    toasts: [...s.toasts, { id, message, type }].slice(-MAX_VISIBLE_TOASTS)
  }))
  setTimeout(() => dismissToast(id), TOAST_DURATION_MS)
}

export const useToasts = () => useToastStore((s) => s.toasts)
