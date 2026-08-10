export interface ExhibitInfo {
  id: string;
  /** Match Blender object name (or startsWith) */
  matchNames: string[];
  title: string;
  category: string;
  description: string;
  videoUrl?: string;
  focusDistance?: number;
}

export const EXHIBITS: ExhibitInfo[] = [
  {
    id: "exhibit_sphere_l",
    matchNames: ["Exhibit_02", "Exhibit_BK_L"],
    title: "镜面球体 · 左侧展位",
    category: "雕塑装置",
    description:
      "高反射金属球体，用于展示 PBR 金属度与环境反射。适合作为品牌主视觉装置。",
    focusDistance: 2.9,
  },
  {
    id: "exhibit_center",
    matchNames: ["Exhibit_03"],
    title: "中心几何体",
    category: "雕塑装置",
    description:
      "展厅视觉焦点。点击可进入 Product Focus，再点 Inspection 近距离查看表面细节。",
    focusDistance: 3.1,
    videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4",
  },
  {
    id: "exhibit_torus",
    matchNames: ["Exhibit_04", "Exhibit_BK_R"],
    title: "环形装置",
    category: "雕塑装置",
    description: "环面造型强调轮廓与高光走势，适合演示真实光照下的材质响应。",
    focusDistance: 2.9,
  },
  {
    id: "exhibit_side_l",
    matchNames: ["Exhibit_06"],
    title: "侧厅展品 A",
    category: "限量系列",
    description: "侧区展台展品，可配合自动漫游路径作为第二停靠点。",
    focusDistance: 2.7,
  },
  {
    id: "exhibit_side_r",
    matchNames: ["Exhibit_07"],
    title: "侧厅展品 B",
    category: "限量系列",
    description: "与侧厅展品 A 形成对称叙事，强化展厅节奏。",
    focusDistance: 2.7,
  },
  {
    id: "exhibit_pedestal_ionic",
    matchNames: ["Squared Ionic Classical Pedestal", "Squared Ionic"],
    title: "爱奥尼柱式基座",
    category: "建筑构件",
    description: "BlenderKit 古典柱座，展示高细节石材法线与粗糙度贴图。",
    focusDistance: 3.3,
  },
  {
    id: "exhibit_pedestal_stone",
    matchNames: ["Retopo_3DModel", "Decorative Stone"],
    title: "石雕装饰基座",
    category: "建筑构件",
    description: "高面数石雕基座（已做 Web 端简化），适合作为重点展位底座。",
    focusDistance: 3.3,
  },
  {
    id: "exhibit_art_1",
    matchNames: ["ArtPanel_1"],
    title: "壁面作品 01",
    category: "平面作品",
    description: "背墙展板系列之一，可替换为企业品牌视觉或数字藏品预览。",
    focusDistance: 3.5,
  },
  {
    id: "exhibit_art_2",
    matchNames: ["ArtPanel_2", "ArtPanel_3", "ArtPanel_4", "ArtPanel_5"],
    title: "壁面作品系列",
    category: "平面作品",
    description: "连续壁挂展板，支持点击查看图文介绍。",
    focusDistance: 3.5,
  },
  {
    id: "exhibit_frame",
    matchNames: ["fancy_picture_frame", "FancyFrame", "hanging_picture_frame"],
    title: "装裱画作",
    category: "平面作品",
    description: "画框与画心分离材质，适合展示高分辨率艺术品贴图。",
    focusDistance: 3.1,
  },
];

export function resolveExhibit(objectName: string): ExhibitInfo | null {
  const lower = objectName.toLowerCase();
  return (
    EXHIBITS.find((item) =>
      item.matchNames.some((name) => lower.includes(name.toLowerCase()))
    ) ?? null
  );
}
