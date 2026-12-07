// Build the premium icon sprite for design-v13 (Solar "bold-duotone" + MDI brand icons).
// Same symbol ids as design-v6 so the page markup stays identical.
// Usage: node tools/v12/v13_sprite.cjs  -> writes tools/v12/v13-sprite.html
const fs = require('fs');
const path = require('path');
const solar = require('@iconify-json/solar/icons.json');
const mdi = require('@iconify-json/mdi/icons.json');

const MAP = {
  'i-home': 'solar:home-2-bold-duotone',
  'i-cap': 'solar:square-academic-cap-bold-duotone',
  'i-grid': 'solar:widget-bold-duotone',
  'i-star': 'solar:star-bold',
  'i-info': 'solar:info-circle-bold-duotone',
  'i-phone': 'solar:phone-calling-rounded-bold-duotone',
  'i-mail': 'solar:letter-bold-duotone',
  'i-pin': 'solar:map-point-bold-duotone',
  'i-user': 'solar:user-rounded-bold-duotone',
  'i-users': 'solar:users-group-rounded-bold-duotone',
  'i-play': 'solar:play-circle-bold-duotone',
  'i-arrow': 'solar:arrow-right-linear',
  'i-chev': 'solar:alt-arrow-down-linear',
  'i-left': 'solar:alt-arrow-left-linear',
  'i-right': 'solar:alt-arrow-right-linear',
  'i-cal': 'solar:calendar-bold-duotone',
  'i-award': 'solar:medal-ribbons-star-bold-duotone',
  'i-video': 'solar:videocamera-record-bold-duotone',
  'i-clock': 'solar:clock-circle-bold-duotone',
  'i-shield': 'solar:shield-check-bold-duotone',
  'i-check': 'solar:check-circle-bold-duotone',
  'i-rocket': 'solar:rocket-2-bold-duotone',
  'i-download': 'solar:download-minimalistic-bold-duotone',
  'i-brief': 'solar:case-round-bold-duotone',
  'i-cloud': 'solar:cloud-bold-duotone',
  'i-terminal': 'solar:code-square-bold-duotone',
  'i-file': 'solar:document-text-bold-duotone',
  'i-monitor': 'solar:monitor-bold-duotone',
  'i-chat': 'solar:chat-round-dots-bold-duotone',
  'i-headset': 'solar:headphones-round-sound-bold-duotone',
  'i-building': 'solar:buildings-2-bold-duotone',
  'i-trend': 'solar:graph-up-bold-duotone',
  'i-globe': 'solar:globus-bold-duotone',
  'i-layers': 'solar:layers-bold-duotone',
  'i-heart': 'solar:heart-bold-duotone',
  'i-target': 'solar:target-bold-duotone',
  'i-help': 'solar:question-circle-bold-duotone',
  'i-card': 'solar:card-bold-duotone',
  'i-send': 'solar:plain-2-bold-duotone',
  'i-wa': 'mdi:whatsapp',
  'i-fb': 'mdi:facebook',
  'i-yt': 'mdi:youtube',
  'i-ig': 'mdi:instagram',
  'i-in': 'mdi:linkedin',
};

const sets = { solar, mdi };
const out = ['<svg width="0" height="0" style="position:absolute" aria-hidden="true">'];
for (const [id, ref] of Object.entries(MAP)) {
  const [prefix, name] = ref.split(':');
  const set = sets[prefix];
  const icon = set.icons[name] || (set.aliases && set.icons[set.aliases[name]?.parent]);
  if (!icon) throw new Error(`missing icon ${ref}`);
  const w = icon.width || set.width || 24;
  const h = icon.height || set.height || 24;
  out.push(`  <symbol id="${id}" viewBox="0 0 ${w} ${h}">${icon.body}</symbol>`);
}
out.push('</svg>');
fs.writeFileSync(path.join(__dirname, 'v13-sprite.html'), out.join('\n'));
console.log('sprite symbols:', Object.keys(MAP).length);
