// Generates placeholder PWA icons as colored squares with "DR" text
// Run with: bun run scripts/generate-icons.ts

const sizes = [192, 512];

for (const size of sizes) {
  const fontSize = Math.round(size * 0.35);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}">
  <rect width="${size}" height="${size}" rx="${Math.round(size * 0.18)}" fill="#1a1a2e"/>
  <text
    x="50%" y="50%"
    dominant-baseline="central"
    text-anchor="middle"
    font-family="-apple-system, BlinkMacSystemFont, sans-serif"
    font-size="${fontSize}"
    font-weight="700"
    fill="#7c6af7"
  >DR</text>
</svg>`;

  // Use Bun's built-in sharp-free approach: write SVG then convert via resvg
  const outPath = `frontend/public/icon-${size}.png`;

  // Bun can run resvg-js if available, otherwise fall back to writing SVG
  // We use the Canvas API via a small trick: write an SVG file and shell to rsvg or
  // just save as SVG renamed — but simplest is to use the @resvg/resvg-js package.
  // Since we may not have it, write a self-contained SVG-to-PNG via fetch to a local renderer.

  // Simplest guaranteed approach: use Bun.spawn with rsvg-convert or convert (ImageMagick)
  // Fall back to just saving the SVG if neither is available.
  const svgPath = outPath.replace(".png", ".svg");
  await Bun.write(svgPath, svg);

  // Try rsvg-convert first, then magick/convert
  const converters = [
    ["rsvg-convert", "-w", String(size), "-h", String(size), "-o", outPath, svgPath],
    ["convert", "-background", "none", svgPath, outPath],
    ["magick", svgPath, outPath],
  ];

  let converted = false;
  for (const [cmd, ...args] of converters) {
    const proc = Bun.spawn([cmd, ...args], { stderr: "ignore", stdout: "ignore" });
    const code = await proc.exited;
    if (code === 0) {
      converted = true;
      console.log(`Generated ${outPath} (via ${cmd})`);
      break;
    }
  }

  if (!converted) {
    // No converter available — save SVG as a stand-in and rename to .png
    // Browsers will reject it as a PNG but at least the file exists
    await Bun.write(outPath, svg);
    console.warn(`No SVG→PNG converter found. Saved SVG content to ${outPath}.`);
    console.warn(`Install rsvg-convert (brew install librsvg) and re-run for real PNGs.`);
  }

  // Clean up temp SVG
  const fs = await import("fs/promises");
  await fs.unlink(svgPath).catch(() => {});
}
