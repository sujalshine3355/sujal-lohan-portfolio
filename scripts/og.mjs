// One-off: builds public/og-image.jpg (1200x630). Run: node scripts/og.mjs
import sharp from "sharp";
const W = 1200, H = 630;
const portrait = await sharp("public/brand/portrait.webp").resize(420, 520, {fit: "cover", position: "top"}).grayscale().toBuffer();
const cover = await sharp("public/media/3d-world/4e5ii9B6RicyEKChUW3nl82kJE.webp").resize(W, H, {fit: "cover"}).blur(18).modulate({brightness: 0.35}).toBuffer();
const svg = `<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">
<rect width="100%" height="100%" fill="#0b0a0a" opacity=".55"/>
<text x="540" y="200" font-family="Georgia, serif" font-size="92" font-weight="700" fill="#f4f1ec">Sujal <tspan font-style="italic" font-weight="400">Lohan</tspan></text>
<text x="544" y="262" font-family="Consolas, monospace" font-size="24" letter-spacing="4" fill="#ff4d5e">VISUAL DESIGNER</text>
<text x="544" y="350" font-family="Arial, sans-serif" font-size="34" fill="#e8e4dc">Brand identity · UI/UX · Motion</text>
<text x="544" y="398" font-family="Arial, sans-serif" font-size="34" fill="#e8e4dc">3D · Social &amp; campaigns</text>
<path transform="translate(1080 470) scale(3)" d="M12 0c.8 6.4 5.6 11.2 12 12-6.4.8-11.2 5.6-12 12-.8-6.4-5.6-11.2-12-12C6.4 11.2 11.2 6.4 12 0Z" fill="#e0182d"/>
<rect x="56" y="55" width="428" height="528" rx="26" fill="none" stroke="#e0182d" stroke-width="3"/>
</svg>`;
await sharp(cover).composite([{input: Buffer.from(svg)}, {input: portrait, left: 60, top: 59}]).jpeg({quality: 86}).toFile("public/og-image.jpg");
console.log("og-image.jpg written");
