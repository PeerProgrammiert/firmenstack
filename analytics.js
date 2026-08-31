const BUFFER_KEY = '__firmenstackEvents';
const allowedMetadata = new Set(['provider','businessType','page']);
const root = typeof window === 'undefined' ? globalThis : window;
if (!Array.isArray(root[BUFFER_KEY])) root[BUFFER_KEY] = [];
function sanitize(metadata) {
  const clean = {};
  for (const [key,value] of Object.entries(metadata || {})) {
    if (allowedMetadata.has(key) && typeof value === 'string') clean[key] = value.slice(0,80);
  }
  return clean;
}
export function recordEvent(name, metadata = {}) {
  if (typeof name !== 'string' || !name) return;
  const event = {name,metadata:sanitize(metadata),timestamp:new Date().toISOString()};
  root[BUFFER_KEY].push(event);
  if (root[BUFFER_KEY].length > 100) root[BUFFER_KEY].splice(0, root[BUFFER_KEY].length - 100);
  if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent('firmenstack:event',{detail:event}));
}
export const readEventBuffer = () => root[BUFFER_KEY].map(e => ({...e,metadata:{...e.metadata}}));
export function clearEventBuffer(){ root[BUFFER_KEY].length = 0; }
