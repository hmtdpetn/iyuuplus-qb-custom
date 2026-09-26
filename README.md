# IYUUPlus 私有定制版

基线：**IYUUPlus 8.3.24**；定制版本：**v8.3.24-custom.1**。

上游仓库：[ledccn/iyuuplus-dev](https://github.com/ledccn/iyuuplus-dev)。
上游标签：`v8.3.24`；准确提交：`69335fbf6f489b25de64909bf0ad68e7ea38d189`。
本项目是在上游基础上的私有定制，不是完全原创项目。保留原始 `LICENSE`、作者署名及第三方许可；原说明保存在[上游原始说明](docs/上游原始说明.md)。

## 本地修改

### 一、qBittorrent 认证兼容

HTTP Header 名按大小写不敏感处理，解决部分 qB 5.x 返回小写 `set-cookie` 后 IYUU 无法识别的问题。
判断仍要求响应头从 `Set-Cookie:` 开始；原有 SID、QBT_SID 和带数字后缀的 Cookie 匹配逻辑不变。

### 二、自动辅种 qB 分类与标签

- 每个自动辅种任务可选择一个已有 qB Category，及多个已有 qB Tags。
- 新任务默认选择 `IYUU自动辅种`；老任务未启用自定义时保留旧行为。
- 仅选择一个 qB、且未启用主辅分离时显示选项；Transmission 保持原行为。
- Category 不自动创建，仅允许 `savePath` 为空字符串的分类。
- 保留原 `save_path`，`autoTMM=false`；不因分类主动移动文件。
- 分类和标签设置失败只记录错误，不影响辅种本身；自动校验逻辑不变。
- 后端再次核对分类、保存路径和移动状态；不支持与外部程序并发修改自动管理状态的原子保证。

## 部署

请使用 Release 的部署包与 runtime 镜像，参阅[部署说明](docs/部署说明.md)。
单独下载 GitHub 自动生成的源码压缩包或只加载 runtime 镜像，都不等于完整部署本定制版。
仓库根目录是应用源码；Release 部署包才使用 `app/ + compose.yaml` 的布局，根目录 Compose 不应在源码工作区直接启动。

runtime 平台固定为 `linux/amd64`；镜像 ID 为：
`sha256:b0d97c6bd7cbc054cab3eaf1ed37f9dbe94207e16cf0e6a0b5a399f871d606bc`。

## 安全说明

本仓库和 Release 不包含个人 Token、Passkey、Cookie、qB 密码、生产数据库、日志、缓存、会话或备份。
部署后必须配置自己的管理员账号、PT 站点和下载器。
上游公开的示例、安装 SQL、空密钥占位模板及依赖库测试样本保留；它们不是生产数据。
内置数据库初始化仍沿用上游公开默认值，切勿将数据库端口暴露到网络；应在新部署环境独立完成凭据加固。
本定制并非纯离线匹配工具，实际辅种仍依赖 IYUU 匹配服务及用户配置的站点。

## 维护

详细修改边界与校验方法见[本地修改说明](docs/本地修改说明.md)。
不要直接运行上游更新脚本、覆盖 app 或使用 `latest` 替换此固定版本。
仓库保留的上游构建工作流不是本 Release 的构建方式；本私有仓库禁用 GitHub Actions，避免意外自动构建或发布。
