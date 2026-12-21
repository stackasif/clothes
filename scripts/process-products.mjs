import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const ARTIFACT_DIR =
  "C:\\Users\\asifa\\.gemini\\antigravity\\brain\\504f11df-339f-4c18-b2e2-9badaec0c98c";
const OUT_DIR = path.resolve("public/images/products");

const ITEMS = [
  {
    src: "tshirt_front_studio_1797831793985.jpg",
    out: "washed-black-tee-front.png",
    bgLow: 30,
    bgHigh: 62,
  },
  {
    src: "lagos_oversized_tee_back_1797831791073.jpg",
    out: "washed-black-tee-back.png",
    bgLow: 30,
    bgHigh: 62,
  },
  {
    src: "stone_hoodie_front_hanger_1797831794553.jpg",
    out: "bone-hoodie-front.png",
    bgLow: 20,
    bgHigh: 46,
  },
  {
    src: "hoodie_back_stone_bone_1797831792353.jpg",
    out: "bone-hoodie-back.png",
    bgLow: 20,
    bgHigh: 46,
  },
  {
    src: "olive_ma1_bomber_front_1797831794530.jpg",
    out: "olive-bomber-front.png",
    bgLow: 28,
    bgHigh: 58,
  },
  {
    src: "olive_bomber_jacket_back_1797831801594.jpg",
    out: "olive-bomber-back.png",
    bgLow: 28,
    bgHigh: 58,
  },
  {
    src: "indigo_denim_chore_jacket_front_1797831810762.jpg",
    out: "indigo-work-jacket-front.png",
    bgLow: 32,
    bgHigh: 64,
  },
  {
    src: "raw_indigo_denim_jacket_back_1797831806446.jpg",
    out: "indigo-work-jacket-back.png",
    bgLow: 118,
    bgHigh: 158,
  },
  {
    src: "charcoal_track_jacket_front_1797831819582.jpg",
    out: "charcoal-track-top-front.png",
    bgLow: 30,
    bgHigh: 62,
  },
  {
    src: "charcoal_track_jacket_back_1797831822852.jpg",
    out: "charcoal-track-top-back.png",
    bgLow: 30,
    bgHigh: 62,
  },
  {
    src: "espresso_knit_sweater_front_1797831819682.jpg",
    out: "espresso-crewneck-front.png",
    bgLow: 30,
    bgHigh: 62,
  },
  {
    src: "espresso_sweater_back_hanger_1797831821717.jpg",
    out: "espresso-crewneck-back.png",
    bgLow: 30,
    bgHigh: 62,
  },
];

const CANVAS_W = 1000;
const CANVAS_H = 1250;
const HOOK_TOP_Y = 24;
const MAX_CONTENT_W = 920;
const MAX_CONTENT_H = 1140;

function colorDist(r, g, b, br, bg, bb) {
  const dr = r - br;
  const dg = g - bg;
  const db = b - bb;
  return Math.sqrt(dr * dr + dg * dg + db * db);
}

function isNeutralNearWhite(r, g, b) {
  const maxC = Math.max(r, g, b);
  const minC = Math.min(r, g, b);
  return maxC - minC < 18;
}

async function processOne({ src, out, bgLow, bgHigh }) {
  const inputPath = path.join(ARTIFACT_DIR, src);
  const outputPath = path.join(OUT_DIR, out);

  const { data, info } = await sharp(inputPath)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const { width, height, channels } = info;
  const pixels = new Uint8Array(data);

  // Sample background color from the four corners
  const cornerCoords = [
    [4, 4],
    [width - 5, 4],
    [4, height - 5],
    [width - 5, height - 5],
  ];
  let br = 0;
  let bg = 0;
  let bb = 0;
  for (const [cx, cy] of cornerCoords) {
    const idx = (cy * width + cx) * channels;
    br += pixels[idx];
    bg += pixels[idx + 1];
    bb += pixels[idx + 2];
  }
  br /= cornerCoords.length;
  bg /= cornerCoords.length;
  bb /= cornerCoords.length;

  // Flood-fill from outer border to mark connected background pixels
  const visited = new Uint8Array(width * height);
  const queue = new Int32Array(width * height);
  let head = 0;
  let tail = 0;

  const trySeed = (x, y) => {
    const p = y * width + x;
    if (visited[p]) return;
    const idx = p * channels;
    const r = pixels[idx];
    const g = pixels[idx + 1];
    const b = pixels[idx + 2];
    const d = colorDist(r, g, b, br, bg, bb);
    if (d <= bgHigh && isNeutralNearWhite(r, g, b)) {
      visited[p] = 1;
      queue[tail++] = p;
    }
  };

  for (let x = 0; x < width; x++) {
    trySeed(x, 0);
    trySeed(x, height - 1);
  }
  for (let y = 0; y < height; y++) {
    trySeed(0, y);
    trySeed(width - 1, y);
  }

  // Also seed the hanger triangular hole (around center-top, y: 12%..26%, x: 42%..58%)
  const holeX0 = Math.floor(width * 0.43);
  const holeX1 = Math.floor(width * 0.57);
  const holeY0 = Math.floor(height * 0.14);
  const holeY1 = Math.floor(height * 0.25);
  for (let y = holeY0; y <= holeY1; y += 3) {
    for (let x = holeX0; x <= holeX1; x += 3) {
      const idx = (y * width + x) * channels;
      const r = pixels[idx];
      const g = pixels[idx + 1];
      const b = pixels[idx + 2];
      if (r > 240 && g > 240 && b > 240 && isNeutralNearWhite(r, g, b)) {
        const p = y * width + x;
        if (!visited[p]) {
          visited[p] = 1;
          queue[tail++] = p;
        }
      }
    }
  }

  while (head < tail) {
    const p = queue[head++];
    const x = p % width;
    const y = (p - x) / width;

    const neighbors = [];
    if (x > 0) neighbors.push(p - 1);
    if (x + 1 < width) neighbors.push(p + 1);
    if (y > 0) neighbors.push(p - width);
    if (y + 1 < height) neighbors.push(p + width);

    for (let i = 0; i < neighbors.length; i++) {
      const np = neighbors[i];
      if (visited[np]) continue;
      const idx = np * channels;
      const r = pixels[idx];
      const g = pixels[idx + 1];
      const b = pixels[idx + 2];
      const d = colorDist(r, g, b, br, bg, bb);
      if (d <= bgHigh && isNeutralNearWhite(r, g, b)) {
        visited[np] = 1;
        queue[tail++] = np;
      }
    }
  }

  // Apply alpha transparency with smooth feathering on background mask
  let minX = width;
  let minY = height;
  let maxX = 0;
  let maxY = 0;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const p = y * width + x;
      const idx = p * channels;
      if (visited[p]) {
        const r = pixels[idx];
        const g = pixels[idx + 1];
        const b = pixels[idx + 2];
        const d = colorDist(r, g, b, br, bg, bb);
        if (d <= bgLow) {
          pixels[idx + 3] = 0;
        } else {
          const t = (d - bgLow) / (bgHigh - bgLow);
          const alpha = Math.round(Math.max(0, Math.min(1, t)) * 255);
          pixels[idx + 3] = Math.min(pixels[idx + 3], alpha);
        }
      }

      if (pixels[idx + 3] > 28) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  const cropW = maxX - minX + 1;
  const cropH = maxY - minY + 1;

  // Crop tightly to garment + hanger
  const croppedBuf = await sharp(Buffer.from(pixels), {
    raw: { width, height, channels },
  })
    .extract({ left: minX, top: minY, width: cropW, height: cropH })
    .png()
    .toBuffer();

  // Scale to fit uniform showroom bounds while locking hanger hook top to HOOK_TOP_Y
  const scale = Math.min(MAX_CONTENT_W / cropW, MAX_CONTENT_H / cropH);
  const targetW = Math.round(cropW * scale);
  const targetH = Math.round(cropH * scale);

  const resizedBuf = await sharp(croppedBuf)
    .resize(targetW, targetH, { kernel: "lanczos3" })
    .png()
    .toBuffer();

  const left = Math.round((CANVAS_W - targetW) / 2);

  await sharp({
    create: {
      width: CANVAS_W,
      height: CANVAS_H,
      channels: 4,
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    },
  })
    .composite([{ input: resizedBuf, left, top: HOOK_TOP_Y }])
    .png({ compressionLevel: 9 })
    .toFile(outputPath);

  console.log(
    `✓ ${out} (${targetW}×${targetH} placed at ${left},${HOOK_TOP_Y})`
  );
}

async function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  for (const item of ITEMS) {
    await processOne(item);
  }
  console.log("All 12 transparent product PNGs generated.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
