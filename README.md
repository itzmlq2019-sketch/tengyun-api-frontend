# 腾云 API 开放平台前端

腾云 API 开放平台的管理端与用户控制台，基于 React 19、Ant Design Pro 和 Umi Max 构建。前端已接入项目后端接口，不再是 Ant Design Pro 示例站点。

## 功能

- 账号登录、会话状态与退出登录
- API 运行概览和调用统计
- 接口目录、在线调试及上下线管理
- 用户接口授权与调用额度发放
- 调用日志和计费状态查询
- 管理员用户视图与 Access Key 信息

## 一键演示

演示模式使用仅限开发环境的本地 Mock 数据，不需要启动 MySQL、Redis、Nacos 或 Java 服务。

```bash
npm install
npm run demo
```

浏览器打开 <http://localhost:8000/>，应用会自动进入登录页。使用：

- 账号：`admin`
- 密码：`12345678`

登录后可以依次查看运行概览、接口目录、授权额度、调用日志和用户管理。Mock 数据不会进入生产构建。

## 连接真实后端

先按照主仓库的 `docs/SECURE_SETUP.md` 启动基础设施和 Java 服务，管理后端默认端口为 `7529`，再运行：

```bash
npm install
npm run start:no-mock
```

开发代理会将 `/user/`、`/interfaceInfo/`、`/userInterfaceInfo/`、`/interfaceInvokeLog/` 和 `/adminOperateLog/` 请求转发到 `http://localhost:7529`。

生产环境可通过 `UMI_APP_API_BASE_URL` 指定 API 基础地址，然后执行：

```bash
npm run build
```

构建产物位于 `dist/`。

## 质量检查

```bash
npm exec -- max setup
npm run tsc
npm run build
```

主仓库的 GitHub Actions 会同时验证 Java 模块和本前端。

## 相关仓库

- 主仓库：<https://github.com/itzmlq2019-sketch/tengyun-api-platform>
- 前端仓库：<https://github.com/itzmlq2019-sketch/tengyun-api-frontend>

## 安全说明

演示账号只存在于本地 Mock 服务中。真实环境不会自动创建默认管理员，也不要将真实数据库密码、Redis 密码、Nacos 凭据、Access Key 或 Secret Key 提交到仓库。
