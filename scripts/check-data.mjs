import { readFile } from 'node:fs/promises';
const data = JSON.parse(await readFile(new URL('../data/roads.json', import.meta.url), 'utf8'));
const expectedAreas = ['Abucay','Bagac','Balanga City','Dinalupihan','Hermosa','Limay','Mariveles','Morong','Orani','Orion','Pilar','Samal'];
const statuses = new Set(['unknown','passable','slow','blocked','flooded','hazard']);
const errors = [];
if (data.schemaVersion !== 1) errors.push('schemaVersion must be 1');
if (JSON.stringify(data.areas.map((area) => area.name)) !== JSON.stringify(expectedAreas)) errors.push('areas must list all 12 Bataan LGUs in the published order');
if (data.routes.length !== 14) errors.push(`expected 14 entries (2 key corridors + 12 LGU summaries), found ${data.routes.length}`);
const ids = new Set();
const areaIds = new Set(data.areas.map((area) => area.id));
for (const route of data.routes) {
  if (!route.id || !route.name) errors.push('each road entry needs an id and name');
  if (ids.has(route.id)) errors.push(`${route.id}: duplicate id`);
  ids.add(route.id);
  if (!statuses.has(route.status)) errors.push(`${route.id}: invalid status ${route.status}`);
  for (const areaId of route.areaIds ?? []) if (!areaIds.has(areaId)) errors.push(`${route.id}: unknown area ${areaId}`);
  if (route.status !== 'unknown') {
    if (!route.observedAt || Number.isNaN(Date.parse(route.observedAt))) errors.push(`${route.id}: a current status needs a valid observedAt time`);
    if (!route.sourceUrl || !/^https:\/\//i.test(route.sourceUrl)) errors.push(`${route.id}: a current status needs an HTTPS sourceUrl`);
    if (!String(route.verifiedBy ?? '').trim()) errors.push(`${route.id}: a current status needs a moderator or agency in verifiedBy`);
  }
}
if (errors.length) { console.error(errors.join('\n')); process.exitCode = 1; }
else console.log(`Road data is valid: ${data.routes.length} entries across ${data.areas.length} Bataan LGUs.`);
