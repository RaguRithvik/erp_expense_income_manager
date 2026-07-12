import fs from 'fs';
import path from 'path';

// Generate a simple SVG placeholder icon for PWA
// Replace these with actual 192x192 and 512x512 PNG icons for production
const svg192 = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="192" height="192" viewBox="0 0 192 192">
  <rect width="192" height="192" rx="40" fill="#10b981"/>
  <text x="96" y="110" font-family="Arial,sans-serif" font-size="80" font-weight="bold" fill="white" text-anchor="middle">₹</text>
</svg>`;

const svg512 = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512">
  <rect width="512" height="512" rx="100" fill="#10b981"/>
  <text x="256" y="290" font-family="Arial,sans-serif" font-size="200" font-weight="bold" fill="white" text-anchor="middle">₹</text>
</svg>`;

const publicDir = path.join(process.cwd(), 'public');

fs.writeFileSync(path.join(publicDir, 'icon-192x192.png-placeholder.svg'), svg192);
fs.writeFileSync(path.join(publicDir, 'icon-512x512.png-placeholder.svg'), svg512);

console.log('SVG placeholder icons created. Convert them to PNG using:');
console.log('  - Online: https://cloudconvert.com/svg-to-png');
console.log('  - CLI: npx svg-to-png public/icon-192x192.png-placeholder.svg public/icon-192x192.png');
console.log('  - Or use ImageMagick: magick public/icon-192x192.png-placeholder.svg public/icon-192x192.png');
console.log('\nRecommended icon design:');
console.log('  - 192x192: Green (#10b981) background, white rupee symbol (₹) or app initials');
console.log('  - 512x512: Same design scaled up');
console.log('  - Use transparent background for maskable icons');
console.log('  - Ensure icons are recognizable at small sizes');
