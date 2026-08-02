/** The fixed hourly grid every court is bookable on, matching the mobile app. */
export const ALL_TIME_SLOTS = Array.from({ length: 24 }, (_, hour) => {
  const pad = (n) => `${n}`.padStart(2, "0");
  return `${pad(hour)}:00 - ${pad(hour + 1)}:00`;
});

const startHour = (slot) => parseInt(slot.split(" - ")[0].split(":")[0], 10);
const endHour = (slot) => parseInt(slot.split(" - ")[1].split(":")[0], 10);

export const sortSlots = (slots) =>
  [...slots].sort((a, b) => startHour(a) - startHour(b));

/**
 * Consecutive selections become a single booking, so 14:00-15:00 + 15:00-16:00
 * is charged and displayed as one two-hour reservation.
 */
export const groupConsecutiveSlots = (slots) => {
  if (!slots.length) return [];
  const sorted = sortSlots(slots);
  const groups = [];
  let current = [sorted[0]];

  for (let i = 1; i < sorted.length; i += 1) {
    if (endHour(sorted[i - 1]) === startHour(sorted[i])) {
      current.push(sorted[i]);
    } else {
      groups.push(current);
      current = [sorted[i]];
    }
  }
  groups.push(current);
  return groups;
};

export const formatSlotGroup = (group) => {
  if (!group.length) return "";
  if (group.length === 1) return group[0];
  return `${group[0].split(" - ")[0]} - ${group[group.length - 1].split(" - ")[1]}`;
};

/**
 * Splits the hourly grid into available / booked / past buckets for a court on
 * a given date. `bookedSlots` comes from GET /api/slots (which returns the
 * slots already taken).
 */
export const buildSlotStatus = (bookedSlots, dateKey) => {
  const booked = new Set(
    (bookedSlots || []).map((s) => `${s.startTime} - ${s.endTime}`),
  );

  const now = new Date();
  const isToday =
    dateKey ===
    `${now.getFullYear()}-${`${now.getMonth() + 1}`.padStart(2, "0")}-${`${now.getDate()}`.padStart(2, "0")}`;
  const minutesNow = now.getHours() * 60 + now.getMinutes();

  const status = { available: new Set(), past: new Set(), booked: new Set() };

  ALL_TIME_SLOTS.forEach((slot) => {
    const [hour, minute] = slot.split(" - ")[0].split(":").map(Number);
    if (booked.has(slot)) {
      status.booked.add(slot);
    } else if (isToday && hour * 60 + minute < minutesNow) {
      status.past.add(slot);
    } else {
      status.available.add(slot);
    }
  });

  return status;
};
