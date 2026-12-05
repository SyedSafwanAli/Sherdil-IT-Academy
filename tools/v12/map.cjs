const DottedMap = require('dotted-map').default;
const map = new DottedMap({ height: 70, grid: 'diagonal' });
const pins = {karachi:[24.86,67.0],lahore:[31.52,74.36],dubai:[25.2,55.27],sharjah:[25.35,55.42],kl:[3.14,101.69]};
const out={};
for (const [k,[lat,lng]] of Object.entries(pins)) out[k]=map.getPin({lat,lng});
const svg = map.getSVG({ radius: 0.22, color: '#C9D3E0', shape: 'circle', backgroundColor: 'transparent' });
require('fs').writeFileSync('../../assets/v12/img/world-dots.svg', svg);
const m=svg.match(/viewBox="([^"]+)"/)||svg.match(/width="([^"]+)" height="([^"]+)"/);
console.log(m[0], JSON.stringify(out));
