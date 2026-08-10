# 数字展厅 · Next.js + React Three Fiber

可部署到 **GitHub + Vercel** 的轻量化 WebGL 数字展厅。

## 快速开始

```bash
npm install
npm run dev
```

打开 [http://localhost:3000](http://localhost:3000)

```bash
npm run build
npm start
```

## 资源结构（已拆分）

| 模块 | 文件 | 约大小 | 内容 |
|------|------|--------|------|
| 展厅主体 | `public/models/hall-shell.glb` | 0.7 MB | 地板/天花/墙裙/玻璃 |
| 家具 | `public/models/hall-furniture.glb` | 0.8 MB | 沙发/椅/茶几/柜 |
| 展品 | `public/models/hall-exhibits.glb` | 1.4 MB | 展台/画框/可交互展品 |
| 装饰 | `public/models/hall-decor.glb` | 1.0 MB | 绿植等 |
| 整包备份 | `public/models/exhibition.glb` | 5.1 MB | 单体 fallback（应用默认不加载） |

加载顺序：`shell → furniture → exhibits → decor`（分 `Suspense` 边界渐进加载）。

重新拆分 / 压缩：

```bash
npm run split:glb      # 从 exhibition.glb 生成模块
npm run optimize:glb   # 二次压缩单体
```

## GitHub 存放建议

| 文件类型 | 当前大小 | 建议 |
|----------|----------|------|
| 拆分后 `.glb` 模块 | 均 < 2 MB | **直接进 Git**，无需 LFS |
| `exhibition.glb` 单体 | 5.1 MB | 可保留；想瘦仓库可删除（应用已用拆分模块） |
| `*.blend` 源文件 | 可达数百 MB–1GB+ | **不要提交**；用 Git LFS 或对象存储/网盘 |
| 未压缩 4K 贴图包 | 易超 50–100 MB | **CDN** 或 LFS，不要直接推裸文件 |

GitHub 限制提醒：

- 单文件硬限制 **100 MB**（超过无法推送）
- 建议保持单文件 **< 50 MB**（超过会警告）
- 仓库建议整体控制在合理范围；大资源用 **Git LFS** 或 **CDN（R2/S3/Vercel Blob）**

当前优化后的 Web 资源 **可以直接放 GitHub，不需要 LFS**。

若以后要加回高清源资产：

1. 压缩/拆分后再提交；或  
2. `git lfs track "*.glb"`；或  
3. 上传 CDN，代码里改 `HALL_MODULES` URL。

## Vercel 部署

Next.js 应用已在**仓库根目录**。

1. Import 仓库 `zhudoiwen/demo1`
2. **Root Directory** 留空 / 设为 `.`（不要再填 `digital-exhibition`）
3. Framework：Next.js（默认）
4. Build：`npm run build` / Output：默认

`public/models/*` 与 `public/draco/*`（本地 Draco 解码器，不依赖 gstatic）会作为静态资源发布。

## 技术栈

Next.js 14 · TypeScript · R3F 8 · Three r170 · Drei · Zustand · Tailwind

## 功能

- 自动导览 / Overview·Focus·Inspect / WASD + 移动端漫游按钮
- 展品点击高亮与信息面板
- 室内边界碰撞
- Adaptive DPR 性能自适应
