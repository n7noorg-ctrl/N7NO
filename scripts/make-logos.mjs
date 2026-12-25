import sharp from "sharp";
const src = "/home/abdulrhman/projects/NAHNU/";
for (const f of ["IMG_7145","IMG_7146","IMG_7148","IMG_7149","IMG_7144"]) {
  const { data, info } = await sharp(src + f + ".PNG").raw().toBuffer({ resolveWithObject: true });
  const px = (x, y) => Array.from(data.slice((y * info.width + x) * 4, (y * info.width + x) * 4 + 4));
  console.log(f, "corner", px(5, 5), "center", px(960, 960));
}
async function out(name, file, height, white) {
  let img = sharp(src + file).trim();
  let buf = await img.png().toBuffer();
  if (white) {
    const { data, info } = await sharp(buf).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    for (let i = 0; i < data.length; i += 4) { data[i] = 255; data[i + 1] = 255; data[i + 2] = 255; }
    buf = await sharp(data, { raw: info }).png().toBuffer();
  }
  const r = await sharp(buf).resize({ height }).png({ compressionLevel: 9 }).toFile("public/brand/" + name);
  console.log(name, r.width, r.height, r.size);
}
await out("logo-blue.png", "IMG_7146.PNG", 220, false);
await out("logo-white.png", "IMG_7146.PNG", 220, true);
await out("wordmark-blue.png", "IMG_7145.PNG", 220, false);
await out("mark-blue.png", "IMG_7148.PNG", 320, false);
await out("mark-white.png", "IMG_7148.PNG", 320, true);
