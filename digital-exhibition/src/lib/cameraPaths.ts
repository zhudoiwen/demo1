export type Vec3 = [number, number, number];

export interface CameraPose {
  position: Vec3;
  target: Vec3;
  label: string;
  /** Seconds to hold after arriving */
  dwell?: number;
  description?: string;
}

/** Blender scene units are meters; +Y depth, +Z up → Three.js Y-up after glTF */
export const OVERVIEW_POSE: CameraPose = {
  position: [0, 2.15, 5.35],
  target: [0, 1.15, -2.4],
  label: "展厅总览",
  dwell: 4,
  description: "从入口俯瞰整个数字展厅",
};

/** Keep preview camera inside the hall (not outside the entrance wall). */
export const ENTRANCE_POSE: CameraPose = {
  position: [0, 1.9, 5.2],
  target: [0, 1.35, -1.8],
  label: "入口",
};

/** Auto-tour waypoints around the hall */
export const TOUR_PATH: CameraPose[] = [
  {
    position: [0, 2.05, 5.2],
    target: [0, 1.2, -2.6],
    label: "入口总览",
    dwell: 4.5,
    description: "欢迎来到数字展厅，首先感受空间尺度",
  },
  {
    position: [-4.4, 1.9, 2.4],
    target: [-2.6, 1.15, -3.1],
    label: "左侧展区",
    dwell: 4.5,
    description: "左侧展台与雕塑装置",
  },
  {
    position: [0, 2.05, 2.4],
    target: [0, 1.2, -3.0],
    label: "中央展区",
    dwell: 5,
    description: "中轴主视觉与重点展品",
  },
  {
    position: [4.4, 1.9, 2.4],
    target: [2.6, 1.15, -3.1],
    label: "右侧展区",
    dwell: 4.5,
    description: "右侧展台与对称陈列",
  },
  {
    position: [0, 1.85, 0.2],
    target: [0, 1.5, -5.2],
    label: "背墙作品",
    dwell: 4.5,
    description: "靠近背墙欣赏壁挂系列",
  },
  {
    position: [5.5, 2.25, 3.8],
    target: [0, 1.2, -1.6],
    label: "斜角全景",
    dwell: 4.5,
    description: "以斜向视角回顾展厅整体",
  },
  {
    ...OVERVIEW_POSE,
    label: "回到总览",
    dwell: 3.5,
    description: "导览结束，可继续自由参观",
  },
];

export function focusPoseFromPoint(
  point: Vec3,
  distance = 3.2,
  height = 1.65
): CameraPose {
  const [x, y, z] = point;
  return {
    position: [x, Math.max(y + 0.35, height), z + distance],
    target: [x, y, z],
    label: "展品聚焦",
  };
}

export function inspectionPoseFromPoint(point: Vec3): CameraPose {
  const [x, y, z] = point;
  return {
    position: [x + 0.85, y + 0.35, z + 1.45],
    target: [x, y + 0.05, z],
    label: "近距离查看",
  };
}
