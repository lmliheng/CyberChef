# CyberChef 简体中文汉化说明

本仓库为 [GCHQ/CyberChef](https://github.com/gchq/CyberChef)（v11.6.0）的简体中文复刻，在线地址：<https://lmliheng.github.io/CyberChef/>

## 汉化范围

| 范围 | 说明 |
| --- | --- |
| 操作名称 | 全部 506 个操作，中文名按 CTF / 安全领域通行术语翻译，Base64、AES、SHA-256 等技术名词保留英文 |
| 操作说明 | 全部 506 个操作的描述，保留原有 HTML 结构与代码示例 |
| 操作分类 | 17 个分类（数据格式、加密 / 编码、哈希、取证等） |
| 参数标签 | 676 个唯一参数名（分隔符、偏移量、密钥、初始向量等） |
| 界面文案 | 主界面按钮、面板标题、搜索框、状态栏、对话框、快捷键帮助与情境帮助（F1） |
| 提示消息 | 烘焙 / 取消 / 保存配方 / 下载 / 复制 / 收藏等操作反馈 |
| 其他 | 加载动画提示语、魔术（Magic）建议、状态栏编码与换行符选择器 |

未翻译的内容：操作内部的报错文本（由各操作自行抛出）、控制台日志、代码注释，以及 GeoCities 等主题名。

## 实现方式（保持与官方兼容）

CyberChef 的配方、深链接与本地存储都以**英文操作名**作为标识，直接改英文名会破坏所有已分享的链接。因此本汉化采用「显示名与内部名分离」的方案：

1. `src/web/i18n/zh-CN.json`：中文词表，按英文操作名索引，包含 `operations`（名称与描述）、`args`（参数标签）、`categories`（分类）。
2. `src/web/i18n.mjs`：提供 `opName()`、`opDesc()`、`argLabel()`、`categoryName()` 四个查询函数。
3. `HTMLOperation` 保留英文 `name` 作为内部标识，新增 `displayName` 用于展示；操作列表项与配方面板标题额外携带 `data-op-name` 属性，拖放、收藏、序列化时读取该属性。
4. 搜索同时匹配中文显示名与英文原名，因此输入 `base64` 或「编码」都能找到对应操作。
5. 分类的 DOM id 仍由英文名生成，避免影响样式与折叠状态。

这样，官方任意深链接（`#recipe=From_Base64(...)`）、已保存的配方和收藏在本版本中都能直接使用，反向导出也依然与官方兼容。

## 构建与部署

```bash
npm ci
npx grunt prod        # 产物在 build/prod
```

GitHub Pages 由 `.github/workflows/pages.yml` 在每次推送到 `master` 时自动构建并发布。

## 许可

汉化基于 CyberChef 原项目，遵循 [Apache License 2.0](LICENSE)。
