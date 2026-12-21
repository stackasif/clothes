import path from "node:path";
import sharp from "sharp";

const DIR = path.resolve("public/images/products");

function clamp(v, min = 0, max = 255) {
  return v < min ? min : v > max ? max : Math.round(v);
}

/**
 * Recolor only the garment pixels while preserving:
 * - full transparency
 * - hanger / dark hardware neutrality where specified
 * - authentic fabric grain, highlights, shadows, and creases
 */
async function recolorGarment({
  src,
  out,
  transformPixel,
}) {
  const inputPath = path.join(DIR, src);
  const outputPath = path.join(DIR, out);

  const { data, info } = await sharp(inputPath)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const { width, height, channels } = info;
  const px = new Uint8Array(data);

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = (y * width + x) * channels;
      const a = px[idx + 3];
      if (a === 0) continue;

      const r = px[idx];
      const g = px[idx + 1];
      const b = px[idx + 2];

      const [nr, ng, nb] = transformPixel(r, g, b, x, y, width, height);
      px[idx] = clamp(nr);
      px[idx + 1] = clamp(ng);
      px[idx + 2] = clamp(nb);
    }
  }

  await sharp(Buffer.from(px), { raw: { width, height, channels } })
    .png({ compressionLevel: 9 })
    .toFile(outputPath);

  console.log(`✓ ${out}`);
}

async function main() {
  // 07. Sage Utility Hoodie (from bone-hoodie) — muted luxury sage/stone-olive fleece
  const boneToSage = (r, g, b, x, y, w, h) => {
    const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    // Preserve black hanger & crest embroidery
    if (lum < 0.24) return [r, g, b];
    // Preserve hanger region near very top
    if (y < h * 0.22 && lum < 0.35) return [r, g, b];
    // Soft muted eucalyptus sage tint preserving highlights & folds
    const factor = Math.min(1, (lum - 0.24) / 0.14);
    const tr = lum * 176;
    const tg = lum * 188;
    const tb = lum * 172;
    return [r + (tr - r) * factor, g + (tg - g) * factor, b + (tb - b) * factor];
  };
  await recolorGarment({
    src: "bone-hoodie-front.png",
    out: "sage-hoodie-front.png",
    transformPixel: boneToSage,
  });
  await recolorGarment({
    src: "bone-hoodie-back.png",
    out: "sage-hoodie-back.png",
    transformPixel: boneToSage,
  });

  // 08. Graphite MA-1 Bomber (from olive-bomber) — matte black/graphite tactical nylon
  const oliveToGraphite = (r, g, b, x, y, w, h) => {
    const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    // Only tint olive/warm pixels, preserve pure hanger black & bright silver zip
    const sat = Math.max(r, g, b) - Math.min(r, g, b);
    if (y < h * 0.2 && sat < 18) return [r, g, b];
    const desat = lum * 255 * 0.72 + 12;
    const tr = desat * 0.96;
    const tg = desat * 0.98;
    const tb = desat * 1.03;
    const blend = Math.min(1, Math.max(0.35, sat / 24));
    return [r + (tr - r) * blend, g + (tg - g) * blend, b + (tb - b) * blend];
  };
  await recolorGarment({
    src: "olive-bomber-front.png",
    out: "graphite-bomber-front.png",
    transformPixel: oliveToGraphite,
  });
  await recolorGarment({
    src: "olive-bomber-back.png",
    out: "graphite-bomber-back.png",
    transformPixel: oliveToGraphite,
  });

  // 09. Washed Slate Chore Jacket (from indigo-work-jacket) — vintage washed charcoal-black denim w/ ecru stitching
  const indigoToCharcoal = (r, g, b, x, y, w, h) => {
    const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    if (y < h * 0.14 && lum < 0.22) return [r, g, b];
    // Preserve bright ecru contrast topstitching and silver buttons
    if (lum > 0.52) return [r, g, b];
    // Neutral charcoal denim wash
    const c = lum * 255 * 1.08 + 8;
    return [c * 0.99, c * 0.99, c * 1.01];
  };
  await recolorGarment({
    src: "indigo-work-jacket-front.png",
    out: "charcoal-work-jacket-front.png",
    transformPixel: indigoToCharcoal,
  });
  await recolorGarment({
    src: "indigo-work-jacket-back.png",
    out: "charcoal-work-jacket-back.png",
    transformPixel: indigoToCharcoal,
  });

  // 10. Forest Knit Crewneck (from espresso-crewneck) — deep alpine pine wool rib knit
  const espressoToForest = (r, g, b, x, y, w, h) => {
    const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    // Preserve matte black hanger
    if (y < h * 0.24 && Math.abs(r - g) < 10 && Math.abs(g - b) < 10) {
      return [r, g, b];
    }
    const factor = y < h * 0.24 ? Math.min(1, Math.max(0, (r - b) / 14)) : 1;
    const tr = lum * 126;
    const tg = lum * 168;
    const tb = lum * 138;
    return [r + (tr - r) * factor, g + (tg - g) * factor, b + (tb - b) * factor];
  };
  await recolorGarment({
    src: "espresso-crewneck-front.png",
    out: "forest-crewneck-front.png",
    transformPixel: espressoToForest,
  });
  await recolorGarment({
    src: "espresso-crewneck-back.png",
    out: "forest-crewneck-back.png",
    transformPixel: espressoToForest,
  });

  // 11. Rust Clay Boxy Tee (from washed-black-tee) — sun-faded washed rust/terracotta tee preserving cream print
  const blackToClay = (r, g, b, x, y, w, h) => {
    const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    // Preserve black hanger & hook cleanly above the collar
    if (y < h * 0.16 && lum < 0.22) return [r, g, b];
    // Preserve cream chest/back text print
    if (lum > 0.62) return [r, g, b];
    // Warm faded terracotta / clay enzyme wash
    const tr = lum * 255 * 1.48 + 18;
    const tg = lum * 255 * 0.92 + 6;
    const tb = lum * 255 * 0.78 + 4;
    return [tr, tg, tb];
  };
  await recolorGarment({
    src: "washed-black-tee-front.png",
    out: "clay-boxy-tee-front.png",
    transformPixel: blackToClay,
  });
  await recolorGarment({
    src: "washed-black-tee-back.png",
    out: "clay-boxy-tee-back.png",
    transformPixel: blackToClay,
  });

  console.log("Generated 5 new garment colorways (10 PNGs).");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
