/**
 * Local-timezone date & time formatting utilities for Speak Up Circle.
 * Every calculation uses the device's actual current date/time and local timezone.
 */

export function getLocalDateKey(input: string | Date): string {
  const date = input instanceof Date ? input : new Date(input);
  if (Number.isNaN(date.getTime())) {
    return '';
  }
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getYesterdayDateKey(now: Date = new Date()): string {
  const yesterday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1);
  return getLocalDateKey(yesterday);
}

/**
 * Formats a message timestamp into the user's local clock time (e.g., "9:43 AM").
 */
export function formatMessageTime(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) {
    return '';
  }
  return new Intl.DateTimeFormat(undefined, {
    hour: 'numeric',
    minute: '2-digit',
  }).format(date);
}

/**
 * Formats a date separator header for chat message groups:
 * returns "Today", "Yesterday", or a full readable local date.
 */
export function formatDateSeparator(isoString: string, now: Date = new Date()): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) {
    return '';
  }

  const targetKey = getLocalDateKey(date);
  const todayKey = getLocalDateKey(now);
  const yesterdayKey = getYesterdayDateKey(now);

  if (targetKey === todayKey) {
    return 'Today';
  }
  if (targetKey === yesterdayKey) {
    return 'Yesterday';
  }

  const sameYear = date.getFullYear() === now.getFullYear();
  return new Intl.DateTimeFormat(undefined, {
    weekday: 'short',
    month: 'long',
    day: 'numeric',
    ...(sameYear ? {} : { year: 'numeric' }),
  }).format(date);
}

/**
 * Compact label for conversation list previews (e.g., "9:43 AM", "Yesterday", or "Nov 18").
 */
export function formatConversationListTime(isoString: string, now: Date = new Date()): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) {
    return '';
  }

  const targetKey = getLocalDateKey(date);
  const todayKey = getLocalDateKey(now);
  const yesterdayKey = getYesterdayDateKey(now);

  if (targetKey === todayKey) {
    return formatMessageTime(isoString);
  }
  if (targetKey === yesterdayKey) {
    return 'Yesterday';
  }

  const sameYear = date.getFullYear() === now.getFullYear();
  return new Intl.DateTimeFormat(undefined, {
    month: 'short',
    day: 'numeric',
    ...(sameYear ? {} : { year: 'numeric' }),
  }).format(date);
}

/**
 * Formats timestamps for posts, comments, announcements, and notifications in local timezone.
 */
export function formatPostTimestamp(isoString: string, now: Date = new Date()): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) {
    return '';
  }

  const diffMs = now.getTime() - date.getTime();
  const diffMinutes = Math.floor(diffMs / 60000);

  if (diffMs >= 0 && diffMinutes < 1) {
    return 'Just now';
  }
  if (diffMs >= 0 && diffMinutes < 60) {
    return `${diffMinutes}m ago`;
  }

  const targetKey = getLocalDateKey(date);
  const todayKey = getLocalDateKey(now);
  const yesterdayKey = getYesterdayDateKey(now);
  const timePart = formatMessageTime(isoString);

  if (targetKey === todayKey) {
    return `Today · ${timePart}`;
  }
  if (targetKey === yesterdayKey) {
    return `Yesterday · ${timePart}`;
  }

  const datePart = new Intl.DateTimeFormat(undefined, {
    month: 'short',
    day: 'numeric',
    ...(date.getFullYear() === now.getFullYear() ? {} : { year: 'numeric' }),
  }).format(date);

  return `${datePart} · ${timePart}`;
}

export function formatEventDate(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) {
    return '';
  }
  return new Intl.DateTimeFormat(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(date);
}

export function formatEventTimeRange(startIso: string, endIso: string): string {
  const start = new Date(startIso);
  const end = new Date(endIso);
  if (Number.isNaN(start.getTime())) {
    return '';
  }
  const formatter = new Intl.DateTimeFormat(undefined, {
    hour: 'numeric',
    minute: '2-digit',
  });
  if (Number.isNaN(end.getTime())) {
    return formatter.format(start);
  }
  return `${formatter.format(start)} – ${formatter.format(end)}`;
}

export function formatJoinDate(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) {
    return '';
  }
  return new Intl.DateTimeFormat(undefined, {
    month: 'long',
    year: 'numeric',
  }).format(date);
}

/**
 * Returns the device's local IANA timezone identifier (e.g., "America/Los_Angeles").
 */
export function getLocalTimeZoneLabel(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || 'Local Time';
  } catch {
    return 'Local Time';
  }
}
