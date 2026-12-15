// SPDX-License-Identifier: MIT
// Balanced splitting adapted from 6rabbit6/game.
function splitAthletesIntoBalancedGroups(athletes, maxAthletesPerGroup) {
  const list = Array.isArray(athletes) ? athletes.slice() : [];
  if (!list.length) {
    return [];
  }

  const maxSize = maxAthletesPerGroup;
  const groupCount = Math.max(1, Math.ceil(list.length / maxSize));
  const baseSize = Math.floor(list.length / groupCount);
  const extraCount = list.length % groupCount;
  const chunks = [];
  let cursor = 0;

  for (let groupIndex = 0; groupIndex < groupCount; groupIndex += 1) {
    const groupSize = baseSize + (groupIndex < extraCount ? 1 : 0);
    chunks.push(list.slice(cursor, cursor + groupSize));
    cursor += groupSize;
  }

  return chunks;
}

const integer = (v, min, max, name) => {
  if (!Number.isSafeInteger(v) || v < min || v > max) throw new Error(name + ' must be an integer in [' + min + ', ' + max + ']');
  return v;
};
const token = (v, name) => {
  if (typeof v !== 'string' || !v.trim() || v.length > 100) throw new Error('Invalid ' + name);
  return v.trim();
};

export function planMeet(entries, options = {}) {
  if (!Array.isArray(entries) || !entries.length || entries.length > 10000) throw new Error('Supply between 1 and 10,000 entries');
  const capacity = integer(options.capacity ?? 6, 1, 100, 'capacity');
  const startBib = integer(options.startBib ?? 101, 1, 999999, 'startBib');
  const intervalMinutes = integer(options.intervalMinutes ?? 5, 1, 1440, 'intervalMinutes');
  const groups = new Map(), bibs = new Map();
  for (const entry of entries) {
    if (!entry || typeof entry !== 'object' || Array.isArray(entry)) throw new Error('Invalid entry');
    const athleteId = token(entry.athleteId, 'athleteId');
    const event = token(entry.event, 'event');
    const division = token(entry.division, 'division');
    const key = JSON.stringify([event, division]);
    if (!groups.has(key)) groups.set(key, {event, division, athletes: new Set()});
    const athletes = groups.get(key).athletes;
    if (athletes.has(athleteId)) throw new Error('Duplicate entry for the same event and division');
    athletes.add(athleteId);
    if (!bibs.has(athleteId)) bibs.set(athleteId, startBib + bibs.size);
  }
  const races = [], athleteLastSlot = new Map();
  for (const {event, division, athletes} of groups.values()) {
    splitAthletesIntoBalancedGroups([...athletes], capacity).forEach((heat, i) => {
      // A slot is sequential. Leave an empty slot if an athlete would otherwise race twice in a row.
      let slot = (races.at(-1)?.slot ?? -1) + 1;
      if (heat.some(id => athleteLastSlot.get(id) === slot - 1)) slot++;
      heat.forEach(id => athleteLastSlot.set(id, slot));
      races.push({event, division, heat: i+1, slot, startOffsetMinutes: slot * intervalMinutes,
        lanes: heat.map((athleteId, j) => ({lane: j+1, athleteId, bib: bibs.get(athleteId)}))});
    });
  }
  return {bibCount:bibs.size, races};
}

