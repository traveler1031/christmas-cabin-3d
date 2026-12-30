# 我们的圣诞小屋 · Christmas Cabin 3D

**[在线体验 · 走进圣诞小屋 →](https://traveler1031.github.io/christmas-cabin-3d/)**

走进雪夜里的木屋，点燃壁炉，在照片墙挂上回忆。拉开柜子的第一格抽屉，还能找到一封藏起来的信。

[![圣诞小屋实景，窗边的布偶猫、照片墙与圣诞树](assets/cabin.webp)](https://traveler1031.github.io/christmas-cabin-3d/)

在线预览使用访客模式。想布置自己的小屋并送给朋友，可以按下方说明在本地运行。

A walkable Three.js Christmas cabin with a photo wall, two letters, a music box and encrypted gift links. Works on desktop and mobile.

## 先逛一圈

使用 **Node.js 24** 和 npm。在项目根目录运行以下命令。

```sh
npm ci
npm run build
npm run dev
```

打开 [本地小屋](http://127.0.0.1:4173/)。修改源码后重新运行 `npm run build` 并刷新页面。运行 `npm test` 可检查场景、碰撞、信件和分享逻辑。

| 操作 | 电脑 | 手机 |
| --- | --- | --- |
| 移动 | WASD 或方向键 | 屏幕摇杆 |
| 环顾 | 按住鼠标拖动 | 在摇杆外滑动 |
| 互动 | 点击物件或打开导览 | 轻触物件或打开导览 |

试着叫醒布偶猫，开关台灯和壁炉，翻看书架上的故事，拿起桌上的物件。浏览器无法启动 WebGL 2 时会显示静态场景，仍可从导览阅读信件和相册。

## 做一份礼物

1. 点照片墙，添加最多 12 张照片并填写说明。默认相框使用冬日插画。
2. 分别编辑圣诞信和抽屉里的信。还可以给树上挂个愿望，在礼物盒里藏张兑换券。
3. 进入「分享小屋」预览收件人看到的效果。

**离线赠送**　直接用浏览器打开构建生成的 `out/index.html`，布置后选择「下载离线礼物」。生成的 HTML 包含完整照片和文字，拿到文件就能阅读。建议提前导出存档，浏览器对本地文件的存储支持可能不同。

**链接赠送**　本地开发服务器只在内存中暂存加密数据，重启后失效。要跨设备分享，请先部署下面的 Pages 版本。本地保存只会更新浏览器草稿。首次发布点击「生成专属链接」，之后修改内容要再点「更新礼物」，收件人刷新原链接即可查看。KV 在不同地区同步可能需要一点时间。

## 部署到 Cloudflare Pages

每个部署有自己的编辑入口。普通首页只展示示例，部署时使用单独的 Pages 项目和 KV 命名空间。

1. 登录 Cloudflare，在 Workers KV 中新建命名空间，复制 ID。用 `npx wrangler login` 授权本地终端。
2. 将 `wrangler.example.jsonc` 复制为 `wrangler.jsonc`，将 `name` 改为自己的 Pages 项目名，填入 KV 的 `id`，保留绑定名 `BUCKET`。
3. 首次部署先创建项目。下列命令里的 `your-project` 都替换为上一步填写的项目名。已有 Pages 项目可跳过第一行。

```sh
npx wrangler pages project create your-project --production-branch main
npm run build:pages
npx wrangler pages deploy out/pages --project-name your-project --branch main
```

4. 第一次构建会在本地生成 `.private/edition.json`。将其中的 `editor` 和 `key` 依次填入 `https://your-project.pages.dev/#edit=<editor>.<key>`，去掉尖括号，用自己的域名打开。请私下备份这个文件，重新构建时沿用同一份。保留布置时使用的浏览器数据，编辑入口本身不会找回已清除的草稿和礼物管理凭据。
5. 只将「分享小屋」生成的 `#gift=` 链接发给收件人。**不要分享 `#edit=` 链接**。仅部署 `out/pages`，请勿上传项目根目录。

### 隐私边界

- 文字与照片在浏览器中用 AES-GCM 加密后上传。解密密钥位于链接的 `#` 之后。拿到完整礼物链接的人都能阅读和转发。撤销会删除云端副本，无法收回已保存的文件。
- 本地草稿、JSON 存档与离线 HTML 都包含明文。请勿将它们、个人素材、真实配置或密钥提交到 Git。公开的源码、纹理、场景文字和预览图对所有人可见。
- 浏览器必须信任托管该网页的服务端代码。请只在自己信任的部署中填写私人内容。

## 修改场景

| 文件 | 用途 |
| --- | --- |
| [client/room.js](client/room.js) 和 [client/walk.js](client/walk.js) | 场景装配、移动、碰撞与交互 |
| [client/anniversary.js](client/anniversary.js) | `startDate` 为示例纪念日，按北京时间零点计时 |
| [client/app.js](client/app.js) 和 [client/audio.js](client/audio.js) | 礼物编辑、界面与合成音乐 |
| [client/seal.js](client/seal.js) 和 [worker/](worker/) | 数据校验、浏览器加密与存储接口 |
| [assets/](assets/) | 材质、字体、预览图和预计算光照 |

仓库包含烘焙好的 `ambient.bin`，正常构建无需 Python。若改动了静态几何或光源，可以在装有 `numpy` 和 `embreex` 的 Python 环境中重新烘焙。

```sh
node scripts/geometry.mjs
python scripts/ambient.py
npm run build
npm test
```

## 许可

项目代码使用 [MIT 许可证](LICENSE)。外部材质、字体及其他素材的来源与许可见 [资源说明](assets/CREDITS.md)。
