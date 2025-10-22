const fs = require('fs');

// Create a simple PNG data URL (1x1 green pixel)
const greenPixelBase64 = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';

// Create 512x512 soccer ball icon
const iconSVG = `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512">
  <circle cx="256" cy="256" r="240" fill="#15803d"/>
  <circle cx="256" cy="256" r="200" fill="#16a34a"/>
  <circle cx="256" cy="256" r="120" fill="#fff"/>
  <path d="M 256 136 L 290 220 L 222 220 Z" fill="#15803d"/>
  <path d="M 256 376 L 222 292 L 290 292 Z" fill="#15803d"/>
  <path d="M 166 256 L 200 200 L 200 312 Z" fill="#15803d"/>
  <path d="M 346 256 L 312 312 L 312 200 Z" fill="#15803d"/>
  <circle cx="256" cy="256" r="40" fill="#15803d"/>
</svg>`;

// Create 48x48 favicon
const faviconSVG = `<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 48 48">
  <circle cx="24" cy="24" r="22" fill="#15803d"/>
  <circle cx="24" cy="24" r="18" fill="#16a34a"/>
  <circle cx="24" cy="24" r="10" fill="#fff"/>
  <circle cx="24" cy="24" r="4" fill="#15803d"/>
</svg>`;

// Convert SVG to PNG using simple approach - create temp files
fs.writeFileSync('/tmp/icon.svg', iconSVG);
fs.writeFileSync('/tmp/favicon.svg', faviconSVG);

console.log('SVG files created');
