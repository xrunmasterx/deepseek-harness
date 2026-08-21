# @deepseek-ai/dsh-client-ui-layout

English | [中文](README.zh.md)

Shell plugin: three-column AppFrame (drag handles and concession chain) plus the `ctx.layout` panel-geometry service; it registers into the runtime-owned `root` slot and declares `sidebar`, `conversation`, `details`, `shell.overlay`, and `shell.surface`. The sidebar resize boundary is an invisible hit strip, while the details boundary retains its floating pill; only details shrinks during concession and then auto-closes. A closed sidebar retains a 56px control rail while details closes to zero width. The package also seats the theme presenter: it consumes resolved `ctx.theme` snapshots and projects them onto the document (`html { color-scheme }` for native UA chrome, `body[data-ds-dark-theme]` from the active color scheme, the theme's alias tokens as inline variables on body, and one owned `<meta name="theme-color">` whose content follows the computed body background). Measuring after palette and token application keeps the rendered background as the single color authority; disposing the presenter removes its metadata node with its other global writes.

AppFrame always mounts the conversation and details columns; a connected Session renders through `SessionProvider`. The transient layout store starts the sidebar at its default width and details closed, and it never reads or writes `localStorage`. Hero and other unselected states also derive a zero rendered details width without changing that stored preference. AppFrame retains the last non-blank Session id across those states: the first Session remains closed, an explicit details action opens the contract default width, returning to the same Session restores its unchanged width, and selecting a different Session closes details before paint. The conversation owner share is empty, while the sidebar owner share contains only `collapsed` and `width`; registrants obtain business data from standard hooks and actions from their own inject faces.

`shell.surface` makes the center column switchable: each list entry (required `id`, `label` for the tab) is a whole full-height view, the built-in conversation stays the `conversation` slot and appears as the first switcher tab, and AppFrame renders the switcher chrome above the sidebar occupant only while at least one alternative surface is registered — a conversation-only composition keeps today's exact frame. While an alternative surface is active, the conversation stays mounted but hidden (composer drafts survive a switch), the details column renders at zero width, and inactive alternative surfaces stay unmounted. A composed surface plugin lands as the boot default through `ctx.layout.claimDefaultSurface` (buffered before the root entry mounts; inert after any explicit navigation), programmatic navigation goes through `ctx.layout.openSurface`, and a ready-state session selection change navigates back to the conversation surface while the boot restore does not.

The `/client` exports are the plugin body (`apply`/`inject`), `LayoutController`, `CONVERSATION_SURFACE`/`SurfaceTab`, and the four owner-share interfaces. AppFrame, the panel store, the surface ledger, and the concession solver remain package-internal.

## Model Experience

None, as the layout shell manages browser viewing state; nothing here reaches a model request.

#### KV Cache effect

None; this package neither assembles nor sends a provider request.

## Known Limitations and Deferred Work

- **Panel geometry is transient** — reload restores the sidebar default and details closed; switching between distinct Session ids also closes details and forgets its dragged width, while unselected surfaces render details at zero width without modifying geometry.
- **The active surface is transient** — reload lands on the conversation or the composition's claimed default, never the last manual choice; surface tab labels resolve at registry changes, so a locale switch alone does not re-render them.
- **Same-session sidebar clicks do not leave an alternative surface** — the session watcher reacts to current-id changes only; the conversation tab is the explicit path back.
- **Concession-chain auto-close derives a zero width without touching the preferred width** — the panel restores itself when the window widens; consumers must not read the stored details width as the rendered truth.
- **No scroll anchoring during squeeze reflow** — layout changes may move the reader's viewport.
