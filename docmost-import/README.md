# Docmost 导入说明

这套文件是面向 Docmost 的页面源稿；仓库根目录的 `goose-docmost-import.zip` 已按同样结构打包，可直接用于批量导入：

1. 新建一个 Space，例如 `goose 源码拆解`。
2. 在 Space 的 Pages 菜单选择 Import pages → Import zip file，上传 `goose-docmost-import.zip`。
3. 如果当前 Docmost 版本没有按目录自动嵌套，把 `00-首页` 设为根页面，再将 `ch01` 到 `ch10` 依次拖入其下。
4. 如需公开分享，在根页面开启 Share，并勾选 Include subpages；如需搜索引擎收录，再开启 Allow search engine indexing。

Docmost 的页面、子页面、Markdown/HTML 导出和公开分享都以当前版本官方文档为准：<https://docmost.com/docs/user-guide/pages>。

如果你的 Docmost 工作区开通了 API/MCP，也可以按同样的页面树批量创建，页面正文直接使用对应 `.md` 文件内容。
