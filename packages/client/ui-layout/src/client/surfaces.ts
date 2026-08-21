/**
 * Main-surface facts shared between the apply world and AppFrame: the
 * built-in conversation surface id, the switcher tab projection of the
 * 'shell.surface' ledger, and the observable source AppFrame consumes
 * through the root entry's inject hooks compartment.
 */
import { resolveSlotLabel } from '@deepseek-ai/dsh-client-ui-slots'
import type { HostObservable, SlotLabel } from '@deepseek-ai/dsh-client-ui-slots'

/**
 * The built-in surface id: the conversation center column that exists in
 * every composition. It is never a 'shell.surface' entry — AppFrame renders
 * it from the 'conversation' slot and lists it as the first switcher tab.
 */
export const CONVERSATION_SURFACE = 'conversation'

/** One switcher tab projected from a 'shell.surface' entry. */
export interface SurfaceTab {
  /** The entry's list id (renderSlot `only` key and store surface id). */
  id: string
  /** Display label, resolved from the entry's SlotLabel (id when absent). */
  label: string
}

/** The root registration's inject face: the surface-tab source for AppFrame. */
export interface LayoutInjected {
  /** Hooks compartment (bound to use<Name> selector hooks by the renderer). */
  hooks: {
    /** Live SurfaceTab projection of the 'shell.surface' registry. */
    surfaces: HostObservable<readonly SurfaceTab[]>
  }
}

/** The slice of the slot registry the ledger reads (ctx.slots, narrowed for tests). */
export interface SurfaceSlotSource {
  /** Current 'shell.surface' entry options in registration order. */
  entries: () => readonly { options: { id?: string; label?: SlotLabel } }[]
  /** Change subscription for the 'shell.surface' key. */
  subscribe: (fn: () => void) => () => void
  /** Monotonic version of the 'shell.surface' key. */
  version: () => number
}

/**
 * Project the 'shell.surface' registry into an observable SurfaceTab list.
 * Snapshot identity is version-keyed: the array is rebuilt only when the
 * slot registry moves, so selector hooks see stable references between
 * registrations. Labels resolve at rebuild time — a locale-thunk label
 * refreshes on the next registry change, not on locale change alone.
 * @param slot - the 'shell.surface' registry slice.
 * @returns observable source for the inject hooks compartment.
 */
export function createSurfaceLedger(slot: SurfaceSlotSource): HostObservable<readonly SurfaceTab[]> {
  let cachedVersion = -1
  let cached: readonly SurfaceTab[] = []
  return {
    getSnapshot: () => {
      const version = slot.version()
      if (version !== cachedVersion) {
        cachedVersion = version
        cached = slot.entries().flatMap((entry) => {
          /* v8 ignore next -- unreachable: list registration validates id at load. */
          if (entry.options.id === undefined) return []
          return [{ id: entry.options.id, label: resolveSlotLabel(entry.options.label) ?? entry.options.id }]
        })
      }
      return cached
    },
    subscribe: slot.subscribe,
  }
}
