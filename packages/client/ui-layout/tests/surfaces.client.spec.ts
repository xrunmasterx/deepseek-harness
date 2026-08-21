/**
 * Surface ledger unit account: version-keyed snapshot identity (stable
 * references between registry moves), label resolution (plain string, locale
 * thunk, absent label falls back to the id), and subscribe passthrough.
 */
import { describe, expect, it, vi } from 'vitest'
import { createSurfaceLedger } from '@deepseek-ai/dsh-client-ui-layout/src/client/surfaces.ts'
import type { SurfaceSlotSource } from '@deepseek-ai/dsh-client-ui-layout/src/client/surfaces.ts'

function bench(initial: ReturnType<SurfaceSlotSource['entries']>) {
  let entries = initial
  let version = 0
  const subscribe = vi.fn((_fn: () => void) => () => {})
  const set = (next: ReturnType<SurfaceSlotSource['entries']>) => {
    entries = next
    version += 1
  }
  const ledger = createSurfaceLedger({
    entries: () => entries,
    subscribe,
    version: () => version,
  })
  return { ledger, set, subscribe }
}

describe('createSurfaceLedger', () => {
  it('projects entry options into tabs, resolving thunk labels and defaulting to the id', () => {
    const { ledger } = bench([
      { options: { id: 'radar', label: '看盘' } },
      { options: { id: 'ops', label: () => '运维' } },
      { options: { id: 'bare' } },
    ])
    expect(ledger.getSnapshot()).toEqual([
      { id: 'radar', label: '看盘' },
      { id: 'ops', label: '运维' },
      { id: 'bare', label: 'bare' },
    ])
  })

  it('keeps snapshot identity stable until the registry version moves', () => {
    const { ledger, set } = bench([{ options: { id: 'radar', label: '看盘' } }])
    const first = ledger.getSnapshot()
    expect(ledger.getSnapshot()).toBe(first)
    set([])
    const second = ledger.getSnapshot()
    expect(second).not.toBe(first)
    expect(second).toEqual([])
  })

  it('passes subscribe through to the slot key subscription', () => {
    const { ledger, subscribe } = bench([])
    const fn = () => {}
    ledger.subscribe(fn)
    expect(subscribe).toHaveBeenCalledExactlyOnceWith(fn)
  })
})
