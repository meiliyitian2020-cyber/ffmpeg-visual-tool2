import { create } from 'zustand'

export interface LogEntry {
    id: string
    timestamp: number
    message: string
    data?: any
    type: 'info' | 'warn' | 'error' | 'action'
}

interface DebugStore {
    logs: LogEntry[]
    addLog: (message: string, data?: any, type?: LogEntry['type']) => void
    clearLogs: () => void
}

export const useDebugStore = create<DebugStore>((set) => ({
    logs: [],
    addLog: (message, data, type = 'info') => {
        set((state) => ({
            logs: [
                {
                    id: Math.random().toString(36).slice(2),
                    timestamp: Date.now(),
                    message,
                    data,
                    type,
                },
                ...state.logs,
            ].slice(0, 100), // Keep last 100 logs
        }))
    },
    clearLogs: () => set({ logs: [] }),
}))
