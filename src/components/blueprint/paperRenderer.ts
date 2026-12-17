import { DAYLIGHT, shadowOffset } from "./notebookLight.ts";
import { foldTip, type Bend, type PaperMesh } from "./paperMesh.ts";
import type { SheetPose } from "./keywayDockMotion.ts";
import type { SurfacePoint } from "./paperSurface.ts";

const CANVAS_PIXEL_LIMIT = 1_800_000;
const RIM_COLOR = "rgba(101,72,43,.28)";
const WARM_SHADOW = "rgba(52,32,12,.26)";
const TRANSMISSION = "rgba(255,244,209,.94)";

function polygon(points: SurfacePoint[]): Path2D {
  const outline = new Path2D();
  for (const point of points) outline.lineTo(point.x, point.y);
  outline.closePath();
  return outline;
}

function clipPolygon(points: SurfacePoint[]): string {
  return `polygon(${points.map(point => `${point.x.toFixed(2)}px ${point.y.toFixed(2)}px`).join(",")})`;
}

// Canvas shadows use backing-store pixels, independent of the current transform.
function setShadow(context: CanvasRenderingContext2D, ratio: number, elevation: number, blur: number, color: string): void {
  const offset = shadowOffset(elevation * ratio);
  context.shadowOffsetX = offset.x;
  context.shadowOffsetY = offset.y;
  context.shadowColor = color;
  context.shadowBlur = blur * ratio;
}

function castShadow(context: CanvasRenderingContext2D, mesh: PaperMesh, outline: Path2D, lift: number, ratio: number): void {
  const outside = new Path2D(outline);
  outside.rect(-mesh.width, -mesh.height, mesh.width * 3, mesh.height * 3);
  context.save();
  context.clip(outside, "evenodd");
  setShadow(context, ratio, lift, 3 + lift * 0.76, WARM_SHADOW);
  context.fillStyle = "#3c2b16";
  context.fill(outline);
  context.restore();
}

function paintCurl(context: CanvasRenderingContext2D, mesh: PaperMesh, bend: Bend, ratio: number): void {
  const flap = foldTip(bend, mesh);
  if (!flap.length) return;
  const [crease, tip] = flap;
  const depth = (tip.x - crease.x) * bend.horizontal + (tip.y - crease.y) * bend.vertical;
  const sun = DAYLIGHT.x * bend.horizontal + DAYLIGHT.y * bend.vertical;
  const gradient = context.createLinearGradient(crease.x, crease.y,
    crease.x + depth * bend.horizontal, crease.y + depth * bend.vertical);
  gradient.addColorStop(0, "#b8a78e");
  gradient.addColorStop(0.16, "#e0d3b8");
  gradient.addColorStop(0.6, sun > 0 ? "#fff9eb" : "#f8efd8");
  gradient.addColorStop(1, TRANSMISSION);
  const path = polygon(flap);
  context.save();
  setShadow(context, ratio, tip.z * 0.25, 2 + tip.z * 0.35, "rgba(48,30,9,.38)");
  context.fillStyle = gradient;
  context.fill(path);
  context.restore();
  context.strokeStyle = RIM_COLOR;
  context.stroke(path);
}

// One light sample per material cell. The browser interpolates the tiny illumination map;
// lettering stays in the actual DOM and never needs a screenshot or texture upload.
function illuminate(mesh: PaperMesh, pixels: ImageData): void {
  const { sine, cosine } = mesh.transform;
  const lightX = DAYLIGHT.x * cosine + DAYLIGHT.y * sine;
  const lightY = DAYLIGHT.y * cosine - DAYLIGHT.x * sine;
  let channel = 0;
  for (let row = 0; row < pixels.height; row++) {
    const upper = mesh.rows[row];
    const lower = mesh.rows[row + 1];
    for (let column = 0; column < pixels.width; column++) {
      const origin = upper[column];
      const adjacent = upper[column + 1];
      const below = lower[column];
      const slopeX = (origin.z - adjacent.z) / (adjacent.horizontal - origin.horizontal);
      const slopeY = (origin.z - below.z) / (below.vertical - origin.vertical);
      const incidence = (lightX * slopeX + lightY * slopeY + DAYLIGHT.z) /
        Math.sqrt(1 + slopeX * slopeX + slopeY * slopeY);
      const light = incidence - DAYLIGHT.z;
      const transmitted = Math.min(0.14, origin.z / 410) * Math.max(0, 1 - incidence);
      const diffuse = Math.abs(light) * 0.84;
      const warmth = transmitted / Math.max(0.001, diffuse + transmitted);
      pixels.data[channel++] = light > 0 ? 255 : 80 + 175 * warmth;
      pixels.data[channel++] = light > 0 ? 246 : 55 + 189 * warmth;
      pixels.data[channel++] = light > 0 ? 212 : 24 + 185 * warmth;
      pixels.data[channel++] = 255 * Math.min(0.34, diffuse + transmitted);
    }
  }
}

function drawLightMap(context: CanvasRenderingContext2D, mesh: PaperMesh, texture: CanvasRenderingContext2D, pixels: ImageData, path: Path2D): void {
  illuminate(mesh, pixels);
  texture.putImageData(pixels, 0, 0);
  context.save();
  context.clip(path);
  // Where the pinned margin extends outside the rotated DOM rectangle it needs real stock.
  context.fillStyle = "#f3eddf";
  context.fillRect(-mesh.width, -mesh.height, mesh.width, mesh.height * 3);
  context.fillRect(0, -mesh.height, mesh.width, mesh.height);
  context.fillRect(0, mesh.height, mesh.width, mesh.height);
  context.drawImage(texture.canvas, 0, 0, mesh.width, mesh.height);
  context.restore();
  context.strokeStyle = RIM_COLOR;
  context.lineWidth = 0.9;
  context.stroke(path);
}

function paintPerforations(context: CanvasRenderingContext2D, mesh: PaperMesh): void {
  context.save();
  context.fillStyle = "#0e0e0d";
  context.lineWidth = 1.6;
  context.strokeStyle = "rgba(48,32,18,.19)";
  for (const pin of mesh.pins) {
    const point = mesh.rows[pin.row][1];
    const attachment = mesh.phase === "opening" ? 1 : pin.locked;
    if (attachment <= 0) continue;
    context.beginPath();
    context.arc(point.x, point.y, 3.9 * attachment, 0, 2 * Math.PI);
    context.fill();
    context.stroke();
  }
  context.restore();
}

export function createRenderer(plate: HTMLElement, canvas: HTMLCanvasElement, mesh: PaperMesh) {

  const context = canvas.getContext("2d");
  const texture = document.createElement("canvas").getContext("2d");
  const ratio = Math.min(window.devicePixelRatio, Math.sqrt(CANVAS_PIXEL_LIMIT / (mesh.width * mesh.height)));
  const pixels = new ImageData(mesh.rows[0].length - 1, mesh.rows.length - 1);
  if (texture) {
    texture.canvas.width = pixels.width;
    texture.canvas.height = pixels.height;
  }
  canvas.width = Math.round(mesh.width * ratio);
  canvas.height = Math.round(mesh.height * ratio);
  plate.style.transformOrigin = "0 0";

  return (pose: SheetPose, bend: Bend) => {
    const { cosine, sine, shiftX, shiftY } = mesh.transform;
    const edge = mesh.outline();
    plate.style.transform = `matrix(${cosine},${sine},${-sine},${cosine},${shiftX},${shiftY})`;
    plate.style.clipPath = clipPolygon(edge);
    if (!context || !texture) return;
    context.resetTransform();
    context.clearRect(0, 0, canvas.width, canvas.height);
    context.scale(ratio, ratio);
    context.transform(cosine, sine, -sine, cosine, shiftX, shiftY);
    const path = polygon(edge);
    const lift = pose.elevation + pose.bow * 0.32 + bend.radius;
    castShadow(context, mesh, path, lift, ratio);
    drawLightMap(context, mesh, texture, pixels, path);
    if (mesh.hasBinding) paintPerforations(context, mesh);
    paintCurl(context, mesh, bend, ratio);
  };
}
