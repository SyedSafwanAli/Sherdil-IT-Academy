// Dotted world map for the Our Clients page:  node tools/site/make_map.cjs
const path = require('path');
const fs = require('fs');
const DottedMap = require(path.join(__dirname, '..', 'v12', 'node_modules', 'dotted-map')).default;
const map = new DottedMap({ height: 70, grid: 'diagonal', region: { lat: { min: -56, max: 76 }, lng: { min: -168, max: 180 } } });
const svg = map.getSVG({ radius: 0.24, color: '#8fb8e0', shape: 'circle', backgroundColor: 'transparent' });
fs.writeFileSync(path.join(__dirname, '..', '..', 'assets', 'v13', 'clients', 'world-dots.svg'), svg);
const vb = svg.match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/);
const W = +vb[1], H = +vb[2];
const pins = { hq: [24.86, 67.0], mena: [24.7, 46.7], europe: [50.1, 8.7], 'north-america': [41.5, -93.5] };
const out = {};
for (const [k, [lat, lng]] of Object.entries(pins)) { const p = map.getPin({ lat, lng }); out[k] = [+(p.x / W * 100).toFixed(2), +(p.y / H * 100).toFixed(2)]; }
console.log(JSON.stringify({ W, H, pins: out }));
