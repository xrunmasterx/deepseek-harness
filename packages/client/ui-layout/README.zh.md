# @deepseek-ai/dsh-client-ui-layout

[English](README.md) | 中文

外壳插件：三栏 AppFrame（拖动手柄与让步链）加 `ctx.layout` 面板几何服务；它注册到运行时拥有的 `root` slot，并声明 `sidebar`、`conversation`、`details`、`shell.overlay` 和 `shell.surface`。侧边栏的缩放边界是不可见命中条带，详情栏边界则保留其浮动胶囊；让步期间只有详情栏会收缩并随后自动关闭。关闭的侧边栏仍保留 56px 控制栏，详情栏则关闭到零宽度。该包还提供主题呈现器：它消费解析后的 `ctx.theme` 快照，并将其投影到 document（用 `html { color-scheme }` 驱动原生 UA 控件，依据当前配色方案设置 `body[data-ds-dark-theme]`，并将主题的别名 token 设为 body 上的内联变量，同时拥有一个 `<meta name="theme-color">`，其内容随计算后的 body 背景色更新）。在应用调色板和 token 后进行测量，可确保渲染后的背景成为唯一的颜色依据；呈现器在 dispose（资源释放）时会移除其自有的元数据节点，并一并清除其写入的其他全局状态。

AppFrame 始终挂载会话栏和详情栏；已连接 Session 通过 `SessionProvider` 渲染。布局 store 是瞬时状态，侧边栏以默认宽度启动，详情栏则保持关闭，且该 store 从不读写 `localStorage`。hero 和其他未选中状态也会将详情栏的渲染宽度派生为零，但不会改变存储的宽度偏好。AppFrame 会跨越这些状态保留最后一个非 blank 会话 id：首个会话保持关闭；显式打开详情栏的操作会使用约定默认宽度；返回同一会话时恢复其未改变的宽度；选择不同会话时，详情栏会在绘制前关闭。会话 owner share 为空，侧边栏 owner share 只包含 `collapsed` 和 `width`；注册方通过标准钩子获取业务数据，并从各自的 inject 接口获取操作。

`shell.surface` 让中央栏可切换：每个 list 条目（必填 `id`，`label` 用作页签文字）都是一个完整的全高视图；内建会话仍是 `conversation` slot，并作为切换器的第一个页签出现；只有注册了至少一个备选表面时，AppFrame 才在侧边栏占用者上方渲染切换器 chrome——纯会话组合保持与现状完全一致的框架。备选表面激活期间，会话保持挂载但隐藏（切换不丢输入草稿），详情栏以零宽度渲染，未激活的备选表面不挂载。组合进来的表面插件通过 `ctx.layout.claimDefaultSurface` 认领启动默认表面（root 条目挂载前会缓冲；任何显式导航之后失效），程序化导航走 `ctx.layout.openSurface`；ready 状态下的会话选择变化会导航回会话表面，而启动恢复不会。

`/client` 导出表层包含插件主体（`apply`／`inject`）、`LayoutController`、`CONVERSATION_SURFACE`／`SurfaceTab` 和四个 owner-share 接口。AppFrame、面板 store、表面清单与让步求解器仍属于包内部。

## 模型体验

无。布局外壳管理浏览器查看状态；这里没有任何内容进入模型请求。

#### KV Cache 影响

无；该包既不组装也不发送提供方请求。

## 已知限制与暂缓事项

- **面板几何信息是瞬时状态**：重新加载会恢复侧边栏默认值，并使详情栏保持关闭；在不同会话 id 之间切换同样会关闭详情栏，并忘记拖动后的宽度，而未选中表面会以零宽度渲染详情栏，但不会修改几何信息。
- **活动表面是瞬时状态**：重新加载落在会话表面或组合认领的默认表面上，从不落在上次的手动选择上；表面页签文字在注册表变化时解析，仅切换语言不会重绘它们。
- **点击当前同一会话不会离开备选表面**：会话监听只响应 current id 的变化；会话页签是显式的返回路径。
- **让步链自动关闭通过推导零宽度实现，不会改动宽度偏好**：窗口变宽时面板会自行恢复；消费方禁止把 store 中的详情宽度当作实际渲染状态。
- **挤压重排期间不提供滚动锚定**：布局变化可能移动读者的 viewport。
