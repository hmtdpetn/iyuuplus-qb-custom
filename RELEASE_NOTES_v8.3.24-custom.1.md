# IYUUPlus 8.3.24 自定义版 r1

基于上游 [ledccn/iyuuplus-dev](https://github.com/ledccn/iyuuplus-dev) 的 `v8.3.24`，准确提交为 `69335fbf6f489b25de64909bf0ad68e7ea38d189`。
本版本是私有定制，保留上游与第三方版权、署名及许可。

## 本版本包含

### 1. qBittorrent 认证兼容

大小写不敏感地识别位于响应头开头的 Set-Cookie，兼容小写 set-cookie；保留原有 Cookie 名解析逻辑。

### 2. 自动辅种分类与标签

单个 qB、关闭主辅分离的任务可选择已有分类和多个标签，默认标签为 IYUU自动辅种。
分类不会自动创建，仅允许无独立 savePath 的分类。保留原 save_path、autoTMM=false 和自动校验逻辑，标记失败不影响辅种结果。
老任务及 Transmission 保持原行为，不更改数据库表结构。
应避免其他程序并发更改下载器自动管理状态；读取与分类设置不具备原子性。

## 部署资产

- `iyuuplus-qb-custom-v8.3.24-custom.1-deploy.tar.gz`：程序、已随上游提交的依赖、Compose 模板和中文部署文档。
- `iyuuplus-runtime-8.3.24-amd64.tar.gz`：Docker runtime 镜像，可通过 docker load 恢复。使用 gzip；仅支持 linux/amd64。
- `SHA256SUMS.txt`：用于校验下载文件完整性。
- 本中文说明另作为独立资产上传。

仅加载镜像不包含 bind mount 中的定制应用，必须使用配套部署包。镜像 ID：
`sha256:b0d97c6bd7cbc054cab3eaf1ed37f9dbe94207e16cf0e6a0b5a399f871d606bc`。

## 新机器部署流程

1. 下载本 Release 的全部资产。
2. 使用 SHA256SUMS 校验。
3. 使用 docker load 导入 runtime 镜像，核对镜像 ID。
4. 在全新空目录解压部署包。
5. 根据根目录 .env.example 填写自己的 Compose 绑定地址与端口；应用配置由网页安装向导生成。
6. 在部署目录执行 `docker compose up -d --pull never --no-build`。
7. 设置自己的管理员账号、IYUU Token、PT 站点和下载器。

详细说明见部署包 `docs/部署说明.md`。默认仅监听本机，内部数据库端口不对外发布。

## 安全提示

Release 不包含个人 IYUU_TOKEN、PT Passkey、Cookie、qB 密码、MariaDB 数据或用户数据库。
上游公开示例、默认初始化值及安装 SQL 保留，新环境应自行完成凭据设置和加固。
本次发布不启动测试容器，不执行自动辅种，也不操作生产 torrent。静态检查与包完整性验证不能替代新机器的完整安装验收。
