import { addDays, format, isBefore, isEqual, parse } from "date-fns";

/**
 * Generate time slots based on poll configuration.
 * @param {Object} config
 * @param {string} config.startDate - YYYY-MM-DD
 * @param {string} config.endDate - YYYY-MM-DD
 * @param {number[]} config.workingDays - 0=Sun, 1=Mon, ..., 6=Sat
 * @param {string} config.startHour - HH:mm
 * @param {string} config.endHour - HH:mm
 * @param {number} config.slotDuration - minutes (30, 60, 90)
 * @param {Array<{start: string, end: string}>} config.excludedRanges - [{start: "12:00", end: "13:00"}]
 * @param {string} config.timezone - e.g., "Europe/Istanbul"
 * @returns {Array<{id: string, start: string, end: string, label: string}>}
 */
export function generateSlots(config) {
  const {
    startDate,
    endDate,
    workingDays = [1, 2, 3, 4, 5],
    startHour = "09:00",
    endHour = "17:00",
    slotDuration = 60,
    excludedRanges = [],
  } = config;

  const slots = [];
  let currentDate = parse(startDate, "yyyy-MM-dd", new Date());
  const lastDate = parse(endDate, "yyyy-MM-dd", new Date());

  while (isBefore(currentDate, lastDate) || isEqual(currentDate, lastDate)) {
    const dayOfWeek = currentDate.getDay();

    if (workingDays.includes(dayOfWeek)) {
      const dateStr = format(currentDate, "yyyy-MM-dd");
      const dayStartTime = parseTimeToMinutes(startHour);
      const dayEndTime = parseTimeToMinutes(endHour);

      let slotStart = dayStartTime;

      while (slotStart + slotDuration <= dayEndTime) {
        const slotEnd = slotStart + slotDuration;
        const slotStartStr = minutesToTime(slotStart);
        const slotEndStr = minutesToTime(slotEnd);

        if (!isExcluded(slotStart, slotEnd, excludedRanges)) {
          const id = `${dateStr}_${slotStartStr}`;

          // Build ISO strings in the specified timezone
          const startISO = `${dateStr}T${slotStartStr}:00`;
          const endISO = `${dateStr}T${slotEndStr}:00`;

          slots.push({
            id,
            start: startISO,
            end: endISO,
            date: dateStr,
            label: `${slotStartStr} – ${slotEndStr}`,
          });
        }

        slotStart += slotDuration;
      }
    }

    currentDate = addDays(currentDate, 1);
  }

  return slots;
}

function parseTimeToMinutes(timeStr) {
  const [hours, minutes] = timeStr.split(":").map(Number);
  return hours * 60 + minutes;
}

function minutesToTime(minutes) {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

function isExcluded(slotStart, slotEnd, excludedRanges) {
  return excludedRanges.some((range) => {
    const rangeStart = parseTimeToMinutes(range.start);
    const rangeEnd = parseTimeToMinutes(range.end);
    // Slot overlaps with excluded range if it starts before range ends
    // and ends after range starts
    return slotStart < rangeEnd && slotEnd > rangeStart;
  });
}

/**
 * Generate time slots from per-date configurations.
 * Each selected date can have its own time config, or fall back to defaults.
 * @param {Object} config
 * @param {string[]} config.selectedDates - Array of 'YYYY-MM-DD' strings
 * @param {Object} config.defaultTimeConfig - { startHour, endHour, slotDuration, excludedRanges }
 * @param {Object} [config.dateOverrides] - { 'YYYY-MM-DD': { startHour, endHour, slotDuration, excludedRanges } }
 * @returns {Array<{id: string, start: string, end: string, date: string, label: string}>}
 */
export function generateSlotsFromDateConfigs(config) {
  const { selectedDates, defaultTimeConfig, dateOverrides = {} } = config;
  const slots = [];

  for (const dateStr of selectedDates) {
    const dayConfig = dateOverrides[dateStr] || defaultTimeConfig;
    const startHour = dayConfig.startHour || defaultTimeConfig.startHour;
    const endHour = dayConfig.endHour || defaultTimeConfig.endHour;
    const slotDuration =
      dayConfig.slotDuration || defaultTimeConfig.slotDuration;
    const excludedRanges =
      dayConfig.excludedRanges || defaultTimeConfig.excludedRanges || [];

    const dayStartTime = parseTimeToMinutes(startHour);
    const dayEndTime = parseTimeToMinutes(endHour);

    let slotStart = dayStartTime;
    while (slotStart + slotDuration <= dayEndTime) {
      const slotEnd = slotStart + slotDuration;
      const slotStartStr = minutesToTime(slotStart);
      const slotEndStr = minutesToTime(slotEnd);

      if (!isExcluded(slotStart, slotEnd, excludedRanges)) {
        const id = `${dateStr}_${slotStartStr}`;
        slots.push({
          id,
          start: `${dateStr}T${slotStartStr}:00`,
          end: `${dateStr}T${slotEndStr}:00`,
          date: dateStr,
          label: `${slotStartStr} – ${slotEndStr}`,
        });
      }

      slotStart += slotDuration;
    }
  }

  return slots;
}

/**
 * Group slots by date for grid display.
 * @param {Array} slots
 * @returns {Object} { 'YYYY-MM-DD': [slot, ...], ... }
 */
export function groupSlotsByDate(slots) {
  const groups = {};
  for (const slot of slots) {
    if (!groups[slot.date]) {
      groups[slot.date] = [];
    }
    groups[slot.date].push(slot);
  }
  return groups;
}

/**
 * Get unique time labels from slots (for row headers).
 * @param {Array} slots
 * @returns {string[]}
 */
export function getUniqueTimeLabels(slots) {
  const seen = new Set();
  const labels = [];
  for (const slot of slots) {
    if (!seen.has(slot.label)) {
      seen.add(slot.label);
      labels.push(slot.label);
    }
  }
  return labels;
}
