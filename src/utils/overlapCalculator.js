/**
 * Compute overlap data from responses.
 * @param {Array} responses - Array of response objects with selectedSlots
 * @returns {Object} { slotId: { count, participants: [names], ratio } }
 */
export function computeOverlap(responses) {
  const overlap = {};
  const total = responses.length;

  for (const response of responses) {
    const slots = response.selectedSlots || [];
    for (const slotId of slots) {
      if (!overlap[slotId]) {
        overlap[slotId] = { count: 0, participants: [] };
      }
      overlap[slotId].count += 1;
      overlap[slotId].participants.push(response.participantName);
    }
  }

  // Add ratio
  for (const slotId in overlap) {
    overlap[slotId].ratio = total > 0 ? overlap[slotId].count / total : 0;
  }

  return overlap;
}

/**
 * Rank slots by overlap count (descending), then date (ascending).
 * @param {Object} overlapMap - Output from computeOverlap
 * @param {Array} allSlots - All generated slots for date sorting
 * @returns {Array} Sorted array of { slotId, count, participants, ratio }
 */
export function rankSlots(overlapMap, allSlots) {
  const slotOrder = {};
  allSlots.forEach((slot, index) => {
    slotOrder[slot.id] = index;
  });

  return Object.entries(overlapMap)
    .map(([slotId, data]) => ({ slotId, ...data }))
    .sort((a, b) => {
      if (b.count !== a.count) return b.count - a.count;
      return (slotOrder[a.slotId] || 0) - (slotOrder[b.slotId] || 0);
    });
}

/**
 * Get best slots — perfect matches and near-matches.
 * @param {Object} overlapMap
 * @param {Array} allSlots
 * @param {number} totalParticipants
 * @returns {{ perfect: Array, nearPerfect: Array }}
 */
export function getBestSlots(overlapMap, allSlots, totalParticipants) {
  const ranked = rankSlots(overlapMap, allSlots);

  const perfect = ranked.filter((s) => s.count === totalParticipants);
  const nearPerfect = ranked.filter(
    (s) =>
      s.count < totalParticipants &&
      s.count >= totalParticipants - 1 &&
      s.count > 0,
  );

  return { perfect, nearPerfect };
}

/**
 * Get participants who did NOT select a given slot.
 * @param {string} slotId
 * @param {Object} overlapMap
 * @param {Array} allParticipantNames
 * @returns {string[]}
 */
export function getMissingParticipants(
  slotId,
  overlapMap,
  allParticipantNames,
) {
  const selected = overlapMap[slotId]?.participants || [];
  return allParticipantNames.filter((name) => !selected.includes(name));
}

/**
 * Generate CSV content from responses and slots.
 * @param {Array} responses
 * @param {Array} slots
 * @returns {string}
 */
export function generateCsv(responses, slots) {
  const header = ["Participant", ...slots.map((s) => `${s.date} ${s.label}`)];
  const rows = responses.map((r) => {
    const name = r.participantName;
    const cells = slots.map((s) =>
      (r.selectedSlots || []).includes(s.id) ? "✓" : "",
    );
    return [name, ...cells];
  });

  return [header, ...rows]
    .map((row) => row.map((cell) => `"${cell}"`).join(","))
    .join("\n");
}
