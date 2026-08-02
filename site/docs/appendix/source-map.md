# 附录：源码地图与建议阅读顺序

## 建议的 90 分钟阅读路线

1. `crates/goose/src/lib.rs`：先知道 runtime 暴露了哪些模块。
2. `crates/goose/src/agents/agent.rs`：只读 `AgentConfig`、`Agent`、`reply`、`reply_impl`、`reply_internal`。
3. `crates/goose-provider-types/src/base.rs`：读 `Provider` 与 `MessageStream`。
4. `crates/goose-provider-types/src/conversation/`：读 `Message`、`Conversation`、`fix_conversation`。
5. `crates/goose/src/agents/extension_manager.rs`：读 `add_extension`、tool cache、`dispatch_tool_call`。
6. `crates/goose/src/tool_inspection.rs` 与 `security/`：读 inspection 结果如何叠加。
7. `crates/goose/src/context_mgmt/mod.rs`：读阈值、压缩和可见性重写。
8. `crates/goose/src/session/session_manager.rs`：读 Session 字段、schema、migration、usage ledger。
9. `crates/goose/src/acp/` 与 `crates/goose-sdk-types/`：理解跨宿主协议。
10. 最后再看具体 provider、CLI command 和 desktop components。

## 关键约束速查

| 约束 | 位置 | 影响 |
| --- | --- | --- |
| `rustls-tls` 与 `native-tls` 互斥 | `crates/goose/src/lib.rs` | 构建 feature 不能同时开两套 TLS。 |
| 最大 turn 默认 1000 | `agents/agent.rs` | 防止模型在没有用户输入时无限工作。 |
| 自动压缩默认阈值 80% | `context_mgmt/mod.rs` | 以 provider context limit 为分母。 |
| Session schema 当前为 15 | `session/session_manager.rs` | 启动时创建或迁移 SQLite。 |
| 工具结果与请求使用同一 id | `conversation/message.rs` | Provider 重建 tool pair、存储和 UI 关联。 |
| provider 可声明自己管理上下文 | `provider-types/base.rs` | goose 跳过部分本地压缩策略。 |
| extension env 有拒绝列表 | `agents/extension.rs` | 阻断 PATH/动态链接器/解释器劫持。 |

## 不应混淆的概念

- `goose` crate ≠ `goose-cli`：前者是 runtime，后者是终端宿主。
- `Provider` ≠ `Agent`：Provider 只负责模型调用和能力元数据。
- `Extension` ≠ `Tool`：一个 extension 可以提供多个 tool/resource/prompt。
- `user_visible` ≠ `agent_visible`：UI 投影和模型上下文投影独立。
- `Recipe` ≠ `Skill`：Recipe 是可执行工作流，Skill 是可发现的 instruction/能力入口。
- `ACP` ≠ MCP：ACP 连接 Agent 与宿主，MCP 连接 Agent 与工具/资源服务器。
