# Blender 数字空间制作环境配置清单

生成时间：2026-08-10  
目标流程：DAZ Studio 人物 → Blender → OpenUSD → NVIDIA Omniverse → UE5 → 高写实数字展厅 / AI数字人 / XR体验

---

## 1. 主机与 Blender 基线

| 项目 | 状态 |
|------|------|
| Blender 路径 | `/Applications/Blender.app` |
| Blender 版本 | **5.1.2**（build 2026-05-19，Darwin arm64） |
| 用户配置目录 | `~/Library/Application Support/Blender/5.1/` |
| 用户插件目录 | `~/Library/Application Support/Blender/5.1/scripts/addons/` |
| 在线访问 | 已开启（`use_online_access = True`） |
| 官方扩展源 | `extensions.blender.org` 已启用 |

---

## 2. 目标插件状态总览

| # | 插件 | 用途 | 状态 | 版本 / 备注 |
|---|------|------|------|-------------|
| 1 | **Node Wrangler** | PBR 材质节点编辑 | ✅ 已启用 | 官方内置 4.1.0，要求 Blender ≥ 5.0 |
| 2 | **BlenderKit** | 高质量模型 / 材质 / HDRI | ✅ 已安装并启用 | 官方 v3.21.0.260628；需登录账号完成授权 |
| 3 | **Auto-Rig Pro** | DAZ 骨骼绑定、动作重定向 | ⏸ 需付费购买 | 未安装（合法授权后安装） |
| 4 | **Faceit** | 面部表情 / BlendShape | ⏸ 需付费购买 | 未安装 |
| 5 | **Rokoko Studio Live** | 动捕实时流 / 重定向 | ✅ 已安装并启用 | 官方 v1.4.3；首次使用建议在偏好设置安装 Libraries |
| 6 | **Hard Ops** | 硬表面建模 | ⏸ 需付费购买 | 未安装 |
| 7 | **BoxCutter** | 硬表面切割 / Boolean | ⏸ 需付费购买 | 未安装 |
| 8 | **ZenUV** | UV 整理 | ⏸ 需付费购买 | 未安装 |
| 9 | **USD Import/Export** | Omniverse / OpenUSD 流程 | ✅ 可用 | 官方内置 `wm.usd_export` / `wm.usd_import`；USDZ 冒烟测试通过 |

---

## 3. 已完成配置详情

### 3.1 Node Wrangler（必须）
- 状态：已启用
- 使用位置：Shader Editor → 工具栏，或快捷键 `Shift + W`
- 对 USD：无负面影响

### 3.2 BlenderKit（必须）
- 来源：GitHub 官方 Release  
  https://github.com/BlenderKit/BlenderKit/releases/tag/v3.21.0.260628
- 安装位置：`.../5.1/scripts/addons/blenderkit/`
- 本地资产目录：`~/Documents/BlenderKit`
- 项目子目录：`assets`
- 默认分辨率：`1024`
- 缩略图 GPU：开启
- **你还需要做一步**：在 Blender 中打开 BlenderKit 面板 → Login / 注册账号 → 完成 API Key 登录（当前 `api_key` 为空）

### 3.3 Rokoko Studio Live（人物动画）
- 来源：官方 GitHub  
  https://github.com/Rokoko/rokoko-studio-live-blender/releases/tag/v1-4-3
- 安装位置：`.../5.1/scripts/addons/rokoko_studio_live/`
- 兼容性：官方 `version_compatibility.json` 中 1.4.2+ 未限制上限；已在 5.1.2 成功加载
- 注意：启用时提示缺少 `boto3` / LZ4（登录库相关）。请在插件偏好设置中按官方流程安装 Libraries，或重启 Blender 后使用面板内安装入口
- 官方文档：https://support.rokoko.com/hc/en-us/articles/4410463492241-How-to-install-the-Blender-plugin

### 3.4 USD / Omniverse 准备
- USD Export：✅
- USD Import：✅
- USDZ Export：✅（冒烟测试通过）
- Hydra Storm：✅ 已启用
- 建议导出设置（Omniverse / UE5 前）：
  - 选中对象导出时确认单位为米
  - 导出材质 / UV / 层级结构
  - 人物建议先整理骨架与 Shape Keys，再导出 USD（USDSkel 支持因场景而异，关键角色可走 FBX/glTF 备选）

---

## 4. 付费插件（已暂停安装）

按你的要求：**不安装盗版，付费授权未到位前暂停**。购买后把 zip 放到本机，我可以继续合法安装与启用。

### 4.1 Auto-Rig Pro（强推荐，DAZ → 动画）
- 官方购买：
  - Superhive / Blender Market：搜索 `Auto-Rig Pro`
  - Gumroad：作者 Lucky3D 商店
  - 文档：https://www.lucky3d.fr/auto-rig-pro/doc/install.html
- 安装方法（Blender 5.1）：
  1. 下载 `auto_rig_pro_x.xx.xx.zip`（**不要解压**）
  2. `Edit → Preferences → Get Extensions / Add-ons → 右上角 ∨ → Install from Disk...`
  3. 选择 zip → 勾选启用 `Auto-Rig Pro`
  4. 如含 `Auto-Rig Pro: Game Engine` / remapper 附属包，同样 Install from Disk
- 期望安装位置：  
  `~/Library/Application Support/Blender/5.1/scripts/addons/`  
  或 Extensions 的 `user_default` 仓库目录
- 兼容性：官方说明最新版支持 Blender 2.93–5.0+（安装后需再核验 5.1.2）

### 4.2 Faceit（面部动画）
- 官方购买：Superhive / 作者官方商店（搜索 `Faceit`）
- 安装：同上 `Install from Disk`，启用后用于 ARKit / BlendShape / 表情绑定
- 与 DAZ：可配合 DAZ Importer 导入的 morphs；与 Faceit 工作流通常优于纯手工 Shape Key

### 4.3 Hard Ops + BoxCutter（硬表面）
- 官方购买（推荐捆绑）：
  - https://superhivemarket.com/products/hard-ops--boxcutter-ultimate-bundle
  - Gumroad：https://masterxeon1001.gumroad.com/l/hopscutter
- 兼容性标注：Blender 3.5–5.1
- 安装：分别安装 `HardOps_*.zip` 与 `BoxCutter_*.zip`，两者都启用

### 4.4 ZenUV（UV）
- 官方购买：Superhive / 作者商店（搜索 `Zen UV`）
- 安装：`Install from Disk` → 启用

---

## 5. 已有、与流程相关的其他插件（保持不动）

| 插件 | 状态 | 对流程的意义 |
|------|------|--------------|
| DAZ Importer (`import_daz` 5.1.0) | 已启用 | DAZ → Blender 核心入口 |
| Rigify | 已启用 | 可作 Auto-Rig Pro 前的备选 / 辅助 |
| FBX / glTF / BVH IO | 已启用 | 动画与跨软件交换备选 |
| Blender MCP | 已启用 | AI / 自动化控制 |
| Meshy | 已启用 | AI 资产辅助（非本次新增） |
| LoopTools / Bool Tool 等 | 已启用 | 建模辅助（非本次新增） |

本次**未安装**任何无关新插件。

---

## 6. 兼容性与 USD 影响评估

| 插件 | 与 Blender 5.1.2 | 对 USD 导出影响 |
|------|------------------|-----------------|
| Node Wrangler | ✅ 官方匹配 | 无影响 |
| BlenderKit | ✅ 可用 | 间接正面（资产/HDRI）；注意导出前清理未用资产 |
| Rokoko Studio Live | ⚠️ 可用，库依赖需完善 | 一般无影响；动捕烘焙后再导出 USD |
| Auto-Rig Pro / Faceit / HOps / BoxCutter / ZenUV | ⏸ 未装 | 购买安装后通常不破坏官方 USD IO；硬表面布尔建议应用后再导出 |

---

## 7. 本地官方安装包备份

已下载到：`/Users/zhudiwen/Desktop/demo1/blender_addons_official/`

- `blenderkit-v3.21.0.260628.zip`
- `rokoko-studio-live-blender-v1-4-3.zip`（原始）
- `rokoko_studio_live_install.zip`（可安装包）

---

## 8. 建议你立刻完成的 3 步

1. **BlenderKit 登录**：3D Viewport → `N` 面板 → BlenderKit → Login  
2. **Rokoko Libraries**：Preferences → Add-ons → Rokoko → 安装 Libraries / 登录 Rokoko ID  
3. **采购授权**（按优先级）：  
   Auto-Rig Pro → Faceit → Hard Ops/BoxCutter → ZenUV  

购买完成后把 zip 路径发给我，我可以继续完成安装、启用与二次校验。

---

## 9. 推荐工作流（当前可用部分）

```
DAZ Studio 角色
    → Blender（DAZ Importer + Node Wrangler + BlenderKit 材质/HDRI）
    →（可选）Rokoko 动捕 / Rigify 临时绑定
    → USD / USDZ 导出
    → NVIDIA Omniverse 组装与材质校准
    → UE5 数字展厅 / AI 数字人 / XR
```

付费插件到位后，将补齐：`Auto-Rig Pro` 重定向、`Faceit` 表情、`HOps/BoxCutter` 工业硬表面、`ZenUV` UV 优化。
