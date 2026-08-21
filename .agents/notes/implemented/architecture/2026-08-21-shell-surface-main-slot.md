# Agent Note: shell.surface — switchable center-column surfaces with composition-claimed boot default

Status: implemented

English | [中文](2026-08-21-shell-surface-main-slot.zh.md)

## Problem

The web shell's center column was hard-wired to the conversation: AppFrame rendered `renderSlot('conversation')` unconditionally, so a composition whose primary experience is not a chat (a trading dashboard profile) had no sanctioned way to occupy the main view. Two mechanisms were missing at once: a slot for whole full-height alternative surfaces, and a way for a composed profile to decide which surface a fresh page load lands on — the client plane has no cordis.yml config channel (the browser loader creates entries with `loader.create({ name })`, no config field, and no client package carries a Schemastery Config), so the host-side "deployment-varying choices are validated Config fields" rule has no client equivalent to lean on.

## Decision

**A `shell.surface` list slot beside `conversation`, not a re-registration of the conversation as an entry.** ui-layout declares `'shell.surface': { kind: 'list', scope: 'root' }` as a fifth child of the root registration. The built-in conversation stays the `conversation` single slot with unchanged semantics and appears as the first switcher tab; AppFrame renders exactly one active alternative surface through `renderSlot('shell.surface', {}, { only: id })`. This keeps the blast radius inside ui-layout — ui-conversation, its session seats, and the details pipeline are untouched.

**Boot default by service claim, because composition is the client plane's configuration.** `ctx.layout.claimDefaultSurface(id)` is the deployment-varying channel: a composed surface plugin claims the landing surface from its apply; removing or disabling the plugin row restores the conversation default. The claim is buffered in LayoutController until the root entry mounts, and the store adopts it only while `surfaceTouched` is false, so explicit navigation always wins. The alternative — a per-entry `initial` registration option — was blocked by the closed list-entry option set (`id/order/label/priority`), and widening the slot core for one consumer was not worth it.

**Surface state lives in the existing layout store; tabs are an inject-hook projection.** `surface`/`surfaceTouched` join panel geometry in the root entry's store (transient by the same rule), and the switcher tab list is a version-keyed `HostObservable` over `slots.entries('shell.surface')` delivered through the root registration's inject hooks compartment — AppFrame stays a pure component.

**Session navigation implies the conversation surface, gated by list phase.** A `ready→ready` current-session change flips back to the conversation; the boot restore crosses `pending→ready` and is deliberately excluded so it cannot cancel a composed boot claim.

## Consequences

A conversation-only composition renders no switcher and keeps today's exact frame (the slot is additive). While an alternative surface is active the conversation stays mounted but hidden (drafts survive), the details column derives zero width, and inactive alternative surfaces stay unmounted. A stored surface id whose entry disappears (plugin unload) falls back to the conversation without clearing the store, so a re-register restores the choice. The client inspect catalog allowlist (`gen-cordis-inspect-catalog`) gained `openSurface`/`claimDefaultSurface`, and the slot catalog regenerated with the new key. Known gaps are recorded in the package README: the active surface is transient across reloads, tab labels resolve only at registry changes, and a same-id session click does not leave an alternative surface.

## Alternatives considered

- **Re-register the conversation as a `shell.surface` entry** — uniform but moves ConversationRoot, its child seats, and every dependent test for zero behavioral gain; the sketch in the cockpit spec (R1.2) was revised to the sibling-slot form.
- **A `defaultSurface` Config field on ui-layout** — no client config channel exists; inventing one (boot-graph config mirroring, a window global via `tapIndex`, or a settings read with a paint gate) is heavier than the claim call and would still need the touched guard.
- **Persist the last manual surface choice in localStorage** — the layout store is deliberately transient, and a sticky per-browser preference would shadow the composition's intent after a cache wipe versus a profile change; the claim keeps the landing surface a property of the composition.
- **An `initial` flag in the registration options** — the list option set is closed in the slot core; widening it for one consumer spreads a niche policy into shared vocabulary.
