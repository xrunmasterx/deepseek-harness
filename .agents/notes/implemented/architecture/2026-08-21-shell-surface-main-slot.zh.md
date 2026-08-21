# Agent Note：shell.surface——可切换的中央栏表面与由组合认领的启动默认值

状态：已实现

[English](2026-08-21-shell-surface-main-slot.md) | 中文

## 问题

Web 外壳的中央栏被硬连线到会话上：AppFrame 无条件渲染 `renderSlot('conversation')`，因此以非聊天体验为主的组合（交易看盘 profile）没有任何被认可的方式占据主视图。同时缺失两个机制：一个承载完整全高备选表面的 slot，以及让组合后的 profile 决定新页面加载落在哪个表面的通道——客户端平面没有 cordis.yml 配置通道（浏览器 loader 用 `loader.create({ name })` 创建条目，没有 config 字段，也没有任何客户端包带 Schemastery Config），宿主侧"部署可变选择必须是可校验 Config 字段"的规则在客户端没有对应物可依赖。

## 决定

**在 `conversation` 旁边加 `shell.surface` list slot，而不是把会话重新注册为条目。** ui-layout 在 root 注册中声明第五个子槽 `'shell.surface': { kind: 'list', scope: 'root' }`。内建会话仍是语义不变的 `conversation` single slot，并作为切换器第一个页签出现；AppFrame 通过 `renderSlot('shell.surface', {}, { only: id })` 恰好渲染一个激活的备选表面。这把影响范围限制在 ui-layout 内——ui-conversation、其会话座位与详情管线均不受影响。

**启动默认值通过服务认领实现，因为组合就是客户端平面的配置。** `ctx.layout.claimDefaultSurface(id)` 是部署可变通道：组合进来的表面插件在其 apply 中认领落地表面；移除或禁用该插件行即恢复会话默认。认领在 LayoutController 中缓冲到 root 条目挂载，且 store 仅在 `surfaceTouched` 为 false 时采纳，因此显式导航永远优先。备选方案——注册项上的 `initial` 选项——被 list 条目选项闭集（`id/order/label/priority`）挡住，为单一消费方拓宽 slot 内核不值得。

**表面状态住在现有布局 store 里；页签是 inject hook 投影。** `surface`／`surfaceTouched` 与面板几何同住 root 条目的 store（同样按瞬时规则），切换器页签列表是对 `slots.entries('shell.surface')` 的版本键控 `HostObservable`，经 root 注册的 inject hooks 舱交付——AppFrame 保持纯组件。

**会话导航隐含会话表面，以列表 phase 做门禁。** `ready→ready` 的当前会话变化切回会话表面；启动恢复跨越 `pending→ready`，被刻意排除，因而不会取消组合的启动认领。

## 后果

纯会话组合不渲染切换器，保持与现状完全一致的框架（该 slot 是增量式的）。备选表面激活期间会话保持挂载但隐藏（草稿留存），详情栏派生零宽度，未激活的备选表面不挂载。存储的表面 id 若其条目消失（插件卸载）则回退到会话且不清除 store，重新注册即恢复选择。客户端 inspect 目录白名单（`gen-cordis-inspect-catalog`）加入了 `openSurface`／`claimDefaultSurface`，slot 目录也随新键再生成。已知缺口记录在包 README：活动表面跨重载是瞬时的，页签文字仅在注册表变化时解析，点击同一会话 id 不会离开备选表面。

## 曾考虑的替代方案

- **把会话重新注册为 `shell.surface` 条目**——更统一，但要挪动 ConversationRoot、其子座位和所有依赖测试，行为上零收益；cockpit spec 中的草案（R1.2）已修订为兄弟槽形式。
- **ui-layout 上的 `defaultSurface` Config 字段**——客户端不存在配置通道；发明一个（boot 图镜像配置、经 `tapIndex` 注入 window 全局、或带首绘门禁的 settings 读取）都比认领调用更重，而且仍需要 touched 守卫。
- **把上次手动表面选择持久化进 localStorage**——布局 store 刻意保持瞬时，且按浏览器粘滞的偏好会在缓存清除与 profile 变更之间遮蔽组合意图；认领让落地表面保持为组合的属性。
- **注册选项里的 `initial` 标志**——slot 内核的 list 选项集是闭集；为单一消费方拓宽会把小众策略扩散进共享词汇。
