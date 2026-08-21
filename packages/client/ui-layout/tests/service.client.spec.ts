/**
 * LayoutController behavior: the cross-plugin panel-action face. Geometry
 * lives in the entry store (layout-store.spec.ts) — here we assert the
 * delegation contract: attachPanels wiring, the three actions forwarding, the
 * unwired fail-loud, and re-attach overwriting a stale action set.
 */
import { describe, expect, it, vi } from 'vitest'
import { LayoutController } from '@deepseek-ai/dsh-client-ui-layout/src/client/service.ts'
import type { PanelActions } from '@deepseek-ai/dsh-client-ui-layout/src/client/service.ts'

function fakePanels(): PanelActions {
  return {
    setSidebar: vi.fn(),
    setDetails: vi.fn(),
    toggleSidebar: vi.fn(),
    setNarrow: vi.fn(),
    openDetails: vi.fn(),
    closeDetails: vi.fn(),
    chooseSurface: vi.fn(),
    claimSurface: vi.fn(),
  }
}

describe('LayoutController', () => {
  it('forwards the three panel actions to the attached set', () => {
    const service = new LayoutController()
    const panels = fakePanels()
    service.attachPanels(panels)

    service.toggleSidebar()
    service.openDetails()
    service.closeDetails()

    expect(panels.toggleSidebar).toHaveBeenCalledTimes(1)
    expect(panels.openDetails).toHaveBeenCalledTimes(1)
    expect(panels.closeDetails).toHaveBeenCalledTimes(1)
    expect(panels.setSidebar).not.toHaveBeenCalled()
    expect(panels.setDetails).not.toHaveBeenCalled()
  })

  it('fails loud before the root entry wired its actions', () => {
    const service = new LayoutController()
    expect(() => { service.toggleSidebar() }).toThrow(/panel actions not wired/)
    expect(() => { service.openDetails() }).toThrow(/panel actions not wired/)
    expect(() => { service.closeDetails() }).toThrow(/panel actions not wired/)
  })

  it('re-attach overwrites the stale action set (entry re-register)', () => {
    const service = new LayoutController()
    const stale = fakePanels()
    const fresh = fakePanels()
    service.attachPanels(stale)
    service.attachPanels(fresh)

    service.toggleSidebar()

    expect(stale.toggleSidebar).not.toHaveBeenCalled()
    expect(fresh.toggleSidebar).toHaveBeenCalledTimes(1)
  })

  it('openSurface forwards as an explicit navigation and fails loud unwired', () => {
    const service = new LayoutController()
    expect(() => { service.openSurface('radar') }).toThrow(/panel actions not wired/)
    const panels = fakePanels()
    service.attachPanels(panels)
    service.openSurface('radar')
    expect(panels.chooseSurface).toHaveBeenCalledExactlyOnceWith('radar')
    expect(panels.claimSurface).not.toHaveBeenCalled()
  })

  it('claimDefaultSurface forwards directly once wired', () => {
    const service = new LayoutController()
    const panels = fakePanels()
    service.attachPanels(panels)
    service.claimDefaultSurface('radar')
    expect(panels.claimSurface).toHaveBeenCalledExactlyOnceWith('radar')
  })

  it('an early claim is buffered (latest wins) and lands on attach, once', () => {
    const service = new LayoutController()
    service.claimDefaultSurface('first')
    service.claimDefaultSurface('radar')
    const panels = fakePanels()
    service.attachPanels(panels)
    expect(panels.claimSurface).toHaveBeenCalledExactlyOnceWith('radar')
    // The buffer drains: a re-attach must not replay the claim.
    const fresh = fakePanels()
    service.attachPanels(fresh)
    expect(fresh.claimSurface).not.toHaveBeenCalled()
  })
})
