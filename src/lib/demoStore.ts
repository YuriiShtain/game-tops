import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { buildDemoDb, type DemoDb } from './demoData'

export const useDemoStore = create<DemoDb>()(
  persist(() => buildDemoDb(), {
    name: 'gametops-demo-v3',
    version: 3,
  }),
)

export function readDemoDb(): DemoDb {
  return useDemoStore.getState()
}

export function mutateDemoDb(mutator: (db: DemoDb) => void): void {
  useDemoStore.setState((state) => {
    const next = structuredClone(state) as DemoDb
    mutator(next)
    return next
  })
}
