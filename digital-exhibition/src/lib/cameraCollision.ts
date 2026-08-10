import * as THREE from "three";

/** Inner walkable volume of the exhibition hall (Three.js Y-up, meters). */
export const ROOM_BOUNDS = {
  minX: -8.2,
  maxX: 8.2,
  minZ: -5.2,
  maxZ: 5.55,
  minY: 1.45,
  maxY: 2.6,
  eyeY: 1.6,
};

export const PLAYER_RADIUS = 0.38;
export const CAMERA_NEAR_CLEARANCE = 0.3;

const _raycaster = new THREE.Raycaster();
const _dir = new THREE.Vector3();
const _target = new THREE.Vector3();
const _box = new THREE.Box3(
  new THREE.Vector3(ROOM_BOUNDS.minX, ROOM_BOUNDS.minY, ROOM_BOUNDS.minZ),
  new THREE.Vector3(ROOM_BOUNDS.maxX, ROOM_BOUNDS.maxY, ROOM_BOUNDS.maxZ)
);
const _meshBox = new THREE.Box3();
const _size = new THREE.Vector3();

export function getRoomBox3() {
  return _box.clone();
}

export function clampInsideRoom(
  position: THREE.Vector3,
  margin = PLAYER_RADIUS
): THREE.Vector3 {
  position.x = THREE.MathUtils.clamp(
    position.x,
    ROOM_BOUNDS.minX + margin,
    ROOM_BOUNDS.maxX - margin
  );
  position.z = THREE.MathUtils.clamp(
    position.z,
    ROOM_BOUNDS.minZ + margin,
    ROOM_BOUNDS.maxZ - margin
  );
  position.y = THREE.MathUtils.clamp(
    position.y,
    ROOM_BOUNDS.minY,
    ROOM_BOUNDS.maxY
  );
  return position;
}

function isArchitectureName(name: string) {
  const n = name.toLowerCase();
  return (
    n.includes("arch_") ||
    n.includes("hall_") ||
    n.includes("wall_") ||
    n.includes("floor") ||
    n.includes("ceiling") ||
    n.includes("wainscot") ||
    n.includes("cove_") ||
    n.includes("glass") ||
    n.includes("window")
  );
}

function isObstacleMesh(mesh: THREE.Mesh): boolean {
  if (!mesh.visible || mesh.userData.skipCollision) return false;
  if (isArchitectureName(mesh.name)) return false;

  _meshBox.setFromObject(mesh);
  if (_meshBox.isEmpty()) return false;
  _meshBox.getSize(_size);

  // Skip giant merged shells (would trap the camera inside)
  if (_size.x > 6 || _size.y > 5 || _size.z > 6) return false;
  // Skip flat floor-like leftovers
  if (_size.y < 0.08 && (_size.x > 3 || _size.z > 3)) return false;
  // Skip tiny dust
  if (_size.length() < 0.2) return false;

  return true;
}

let cachedRoot: THREE.Object3D | null = null;
let cachedObstacles: THREE.Mesh[] = [];
let cachedBoxes: THREE.Box3[] = [];

export function invalidateColliderCache() {
  cachedRoot = null;
  cachedObstacles = [];
  cachedBoxes = [];
}

function getObstacleBoxes(scene: THREE.Scene): THREE.Box3[] {
  const hall =
    scene.getObjectByName("ExhibitionHallRoot") ??
    scene.children.find((c) => c.userData?.isHallRoot) ??
    null;
  const root = hall ?? scene;

  if (cachedRoot !== root || cachedBoxes.length === 0) {
    cachedRoot = root;
    cachedObstacles = [];
    cachedBoxes = [];
    root.traverse((obj) => {
      const mesh = obj as THREE.Mesh;
      if (!mesh.isMesh) return;
      if (!isObstacleMesh(mesh)) return;
      const box = new THREE.Box3().setFromObject(mesh);
      // Expand a bit for camera radius
      box.min.x -= PLAYER_RADIUS;
      box.min.z -= PLAYER_RADIUS;
      box.max.x += PLAYER_RADIUS;
      box.max.z += PLAYER_RADIUS;
      // Only block roughly body height band
      box.min.y = Math.min(box.min.y, 0);
      box.max.y = Math.max(box.max.y, 2.2);
      cachedObstacles.push(mesh);
      cachedBoxes.push(box);
    });
  }
  return cachedBoxes;
}

function blockedAt(boxes: THREE.Box3[], x: number, y: number, z: number) {
  const p = _target.set(x, y, z);
  for (const box of boxes) {
    if (box.containsPoint(p)) return true;
  }
  return false;
}

/**
 * Room walls via bounds + furniture via AABB.
 * Avoids mesh raycasts that trap the camera inside solid wall volumes.
 */
export function collideWalkMove(
  scene: THREE.Scene,
  from: THREE.Vector3,
  wishDelta: THREE.Vector3
): THREE.Vector3 {
  const boxes = getObstacleBoxes(scene);
  const result = from.clone();
  result.y = ROOM_BOUNDS.eyeY;

  // Separate axes so you can slide along obstacles
  const tryX = result.x + wishDelta.x;
  if (!blockedAt(boxes, tryX, result.y, result.z)) {
    result.x = tryX;
  }

  const tryZ = result.z + wishDelta.z;
  if (!blockedAt(boxes, result.x, result.y, tryZ)) {
    result.z = tryZ;
  }

  // If somehow stuck inside an obstacle, nudge toward room center
  if (blockedAt(boxes, result.x, result.y, result.z)) {
    result.x = THREE.MathUtils.lerp(result.x, 0, 0.35);
    result.z = THREE.MathUtils.lerp(result.z, 1.5, 0.35);
  }

  return clampInsideRoom(result);
}

/**
 * Pull camera toward look-target if props occlude the view.
 */
export function resolveOccludedCamera(
  scene: THREE.Scene,
  cameraPos: THREE.Vector3,
  lookTarget: THREE.Vector3,
  minDistance = 0.7
): THREE.Vector3 {
  // Only raycast small obstacles, never giant architecture shells
  if (cachedRoot === null) getObstacleBoxes(scene);
  const colliders = cachedObstacles;
  if (colliders.length === 0) {
    return clampInsideRoom(cameraPos.clone(), 0.2);
  }

  _dir.subVectors(cameraPos, lookTarget);
  const distance = _dir.length();
  if (distance < 1e-4) return clampInsideRoom(cameraPos.clone(), 0.2);

  _dir.normalize();
  _raycaster.far = distance;
  _raycaster.set(lookTarget, _dir);
  const hits = _raycaster.intersectObjects(colliders, false);
  const hit = hits.find((h) => h.distance > minDistance * 0.45);

  if (!hit) {
    return clampInsideRoom(cameraPos.clone(), 0.2);
  }

  const safeDist = Math.max(minDistance, hit.distance - CAMERA_NEAR_CLEARANCE);
  _target.copy(lookTarget).addScaledVector(_dir, safeDist);
  _target.y = THREE.MathUtils.clamp(
    _target.y,
    ROOM_BOUNDS.minY,
    ROOM_BOUNDS.maxY
  );
  return clampInsideRoom(_target, 0.2);
}

/** Debug helper */
export function getObstacleCount(scene: THREE.Scene) {
  return getObstacleBoxes(scene).length;
}
