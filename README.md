# Notes

以 AI 为主建设、人参与探索、讨论、决策和审阅的内容仓库。内容与 [Writing](https://github.com/annouimo-web/writing) 使用相同格式，由 [Website](https://github.com/annouimo-web/website) 统一预览和发表。

`publishing.toml` 定义发表分类与正文；文章采用 Markdown，资源随正文组织。研究过程记录在 `records/`，不参与发表。独立 HTML 可通过普通静态 HTTP 服务预览，局部数学行为测试可用 `node --test tests/*.test.mjs` 执行；不需要仓库级依赖或构建程序。
