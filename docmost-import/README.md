# Docmost 导入说明

这套文件是面向 Docmost 的页面源稿：

1. 新建一个 Space，例如 `goose 源码拆解`。
2. 将 `00-首页.md` 作为根页面导入。
3. 将 `chapters/` 下 10 个 Markdown 文件作为根页面的子页面，顺序为 `ch01` 到 `ch10`。
4. 如需公开分享，在根页面开启 Share，并勾选 Include subpages；如需搜索引擎收录，再开启 Allow search engine indexing。

Docmost 的页面、子页面、Markdown/HTML 导出和公开分享都以当前版本官方文档为准：<https://docmost.com/docs/user-guide/pages>。

如果你的 Docmost 工作区开通了 API/MCP，也可以按同样的页面树批量创建，页面正文直接使用对应 `.md` 文件内容。
