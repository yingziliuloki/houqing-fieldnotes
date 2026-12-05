# 将候晴发布到 Cloudflare Pages

这是一份纯静态网站。Pages 托管 `dist/` 里的网页、模块、样式和插画，访问者的作答由浏览器保存。选择 Free 计划即可练习发布，使用平台分配的 `pages.dev` 地址即可。Free 计划的 Git 构建额度为每月 500 次、并发 1 次。[Pages 平台额度](https://developers.cloudflare.com/pages/platform/limits/)

## 本次发布记录

2026 年 12 月 5 日已通过 Wrangler 4.171.0 在 Cloudflare Pages 创建并发布项目 `houqing-fieldnotes`。生产分支为 `main`，首次上线对应源码提交 `616809a`，部署编号前缀为 `749612cc`。线上更新请沿用此项目名。正式首页已返回 HTTP 200，并通过三个情境的完整作答、刷新续答、结果复盘及导出验证。[打开正式网站](https://houqing-fieldnotes.pages.dev/)

## 路线一 · 用发布包上线

适合第一次体验。交付包位于 `release/houqing-pages.zip`，解压后的第一层就能看到 `index.html`。在控制台可以直接使用这个 ZIP。

1. 登录 [Cloudflare 控制台](https://dash.cloudflare.com/)，选定自己的账户，进入 **Workers & Pages**，点击 **Create application**。
2. 进入 **Pages** 的 **Get started / Continue to Pages**，选择 **Drag and drop your files** 或 **Direct Upload**。在项目名中填入可用的英文名，例如 `houqing-fieldnotes`。
3. 拖入发布包，或选择整个 `dist` 目录。点击 **Deploy site / Save and Deploy**。完成后打开控制台实际返回的生产地址。可以把这一条地址分享给别人。[Direct Upload 官方步骤](https://developers.cloudflare.com/pages/get-started/direct-upload/)
4. 修改代码后先按下节重新构建，再到**同一个项目**的 **Deployments → Create a new deployment** 上传新产物，选择 **Production** 更新原地址。

### 重新制作 ZIP

在 Windows PowerShell 中运行下列命令，生成物只包含网页需要的文件。发布目录和 ZIP 均可在本地重建。

```powershell
Set-Location 'E:\微信小程序\bayes-fieldnotes'
node --test
node scripts/build.mjs
New-Item -ItemType Directory -Force release | Out-Null
python -m zipfile -c release/houqing-pages.zip (Get-ChildItem dist | ForEach-Object FullName)
python -m zipfile -l release/houqing-pages.zip
```

请检查列表中有顶层 `index.html`、`_headers` 和 `assets/coast.webp`。

## 路线二 · 在终端发布同一份产物

适合学习 CLI。先安装含 npm/npx 的 Node.js，再在项目根目录运行。只有部署工具需要联网下载；浏览器中的应用没有 npm 依赖。若本机使用 pnpm，可将每一条 `npx wrangler@4.171.0` 换成 `pnpm dlx wrangler@4.171.0`。

```powershell
node --test
node scripts/build.mjs
npx wrangler@4.171.0 login --scopes account:read user:read pages:write
npx wrangler@4.171.0 whoami
```

在浏览器确认授权并回到终端，核对登录账户。**仅首次创建 Direct Upload 项目**时执行下面的创建命令。如果已在控制台创建项目，直接用已有项目名执行发布命令。将示例名替换为实际可用的项目名。

```powershell
npx wrangler@4.171.0 pages project create houqing-fieldnotes --production-branch main --force
npx wrangler@4.171.0 pages deploy dist --project-name houqing-fieldnotes --branch main
```

本次实测的 Wrangler 4.171.0 在首次创建时默认会尝试转入 Workers 工作流。这里的 `--force` 让创建命令直接建立 Pages 项目。已有项目使用上面的 `pages deploy` 命令即可。

日后更新只需测试、构建、再执行最后一条命令。将 `--branch main` 改为 `--branch review` 可先创建预览，验收后用相同的 `dist` 发布到 `main`。凭据由本机 Wrangler 管理。[Pages Direct Upload 与 CLI](https://developers.cloudflare.com/pages/get-started/direct-upload/)

## 路线三 · 从 Git 提交自动发布

如果学习重点是“推送提交就上线”，首次建 Pages 项目时选 **Import an existing Git repository**。Direct Upload 项目以后要接入 Git 自动构建，需要新建一个 Git 集成的 Pages 项目。两种模式适合分开练习。[Pages Git 集成](https://developers.cloudflare.com/pages/get-started/git-integration/)

当前子目录是独立 Git 仓库。先在 GitHub 或 GitLab 创建空仓库，在本项目中关联该仓库并推送 `main`。仓库地址按实际替换。

```powershell
git remote add origin <你的仓库地址>
git push -u origin main
```

在 Pages 授权并选择这个仓库，在构建设置中填写以下值。

| 设置 | 本项目取值 |
| --- | --- |
| Production branch | `main` |
| Framework preset | `None` |
| Root directory | 本项目独立建仓时留空；若以后合入父仓，填写相对于仓库根的项目目录 |
| Build command | `node --test && node scripts/build.mjs` |
| Build output directory | `dist` |
| Environment variables | 可将 `NODE_VERSION` 设为 `22`；应用无需业务密钥 |

选择 **Save and Deploy**，在构建日志里核对规则测试通过和产物上传成功。之后向功能分支推送会产生预览部署；将修改合并回 `main` 后，生产地址更新。[Git 项目构建设置](https://developers.cloudflare.com/pages/get-started/git-integration/)

## 发布验收和回滚

- 用无痕窗口打开生产地址。首页应有海岸插画、三个案例和页脚署名。进入渡船练习，把初判设为 20%，完成作答后检查计算结果为 42.9%。
- 在作答中途刷新一次，步骤与输入应恢复。完成后打开「我的手记」并导出文本。换一个浏览器打开站点时，手记从空白开始。
- 如果首页 404，检查上传包顶层是否有 `index.html`。如果首页能打开但样式或插画缺失，检查 `style.css`、JS 模块和 `assets/` 是否随同上传。在开发者工具的 Network 查看失败的资源。
- 要恢复旧版本，在 Pages 项目 **Deployments** 中找到一个先前成功的生产部署，打开菜单并选择 **Rollback to this deployment**。Git 模式同时在仓库中还原对应修改，使下一次构建继续沿用正确源码。[Pages 回滚](https://developers.cloudflare.com/pages/configuration/rollbacks/)

