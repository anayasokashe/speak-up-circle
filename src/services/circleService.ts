import type {
  Circle,
  CircleAnnouncement,
  CircleCategory,
  CircleEvent,
  CircleIconName,
  CreateAnnouncementPayload,
} from '../types';
import { apiRequest, normalizeTimestamp } from './apiClient';

interface BackendCircleDto {
  id: number | string;
  circle_name: string;
  description: string;
  category: Exclude<CircleCategory, 'All'>;
  image?: string;
  created_at?: string;
  members?: Array<number | string>;
  followers?: Array<number | string>;
  activities?: string[];
}

interface BackendEventDto {
  id: number | string;
  circle_id: number | string;
  event_title: string;
  description: string;
  event_date: string;
  event_time: string;
  location: string;
  status?: 'upcoming' | 'past';
  participants?: Array<number | string>;
}

interface BackendAnnouncementDto {
  id: number | string;
  circle_id: number | string;
  user_id?: number | string | null;
  title: string;
  description: string;
  created_at: string;
}

const DEFAULT_ACTIVITIES_BY_CATEGORY: Record<string, string[]> = {
  Technology: [
    'Architecture & system design discussions',
    'Cloud infrastructure & tooling showcases',
    'Technical quiz preparation & peer demos',
  ],
  Coding: [
    'Weekly algorithmic problem-solving practice',
    'Code review & clean refactoring workshops',
    'Competitive coding challenges',
  ],
  'AI & ML': [
    'Hands-on machine learning model labs',
    'Paper reading & practical AI engineering sessions',
    'Dataset preparation & evaluation clinics',
  ],
  'Web Development': [
    'Full-stack React & Node.js build nights',
    'REST API design & SQLite persistence labs',
    'Accessible UI & responsive layout clinics',
  ],
  Sports: [
    'Campus athletic meetups & fitness runs',
    'Team scrimmages & friendly tournaments',
    'Outdoor recreation planning',
  ],
  Photography: [
    'Weekend photo walks & natural light studies',
    'Composition & editing critique circles',
    'Campus documentary exhibitions',
  ],
  Music: [
    'Acoustic jam sessions & songwriting circles',
    'Audio production & mixing workshops',
    'Live listening & feedback evenings',
  ],
  Entrepreneurship: [
    'Startup idea validation & user research sprints',
    'Prototype demos & pitch feedback rounds',
    'Founder roundtables & project exhibitions',
  ],
  Reading: [
    'Bi-weekly book & essay group discussions',
    'Technical & literary reading notes sharing',
    'Open-floor thematic roundtables',
  ],
  Arts: [
    'Sketchbook & illustration studio sessions',
    'Visual design & color composition critiques',
    'Collaborative community art showcases',
  ],
};

function parseEventDateTime(
  dateStr: string,
  timeRangeStr?: string
): { startsAt: string; endsAt: string } {
  const [y, m, d] = (dateStr || '').split('-').map(Number);
  if (!y || !m || !d) {
    const nowIso = new Date().toISOString();
    return { startsAt: nowIso, endsAt: nowIso };
  }

  const parts = (timeRangeStr || '').split('-').map((s) => s.trim());
  const parseClock = (clockStr: string, fallbackHour: number) => {
    const match = /^(\d{1,2}):(\d{2})\s*(AM|PM)$/i.exec(clockStr);
    if (!match) {
      return { hours: fallbackHour, minutes: 0 };
    }
    let hours = Number(match[1]);
    const minutes = Number(match[2]);
    const meridiem = match[3].toUpperCase();
    if (meridiem === 'PM' && hours !== 12) hours += 12;
    if (meridiem === 'AM' && hours === 12) hours = 0;
    return { hours, minutes };
  };

  const startClock = parseClock(parts[0] || '', 10);
  const endClock = parseClock(parts[1] || '', startClock.hours + 2);
  const start = new Date(y, m - 1, d, startClock.hours, startClock.minutes, 0, 0);
  const end = new Date(y, m - 1, d, endClock.hours, endClock.minutes, 0, 0);
  return { startsAt: start.toISOString(), endsAt: end.toISOString() };
}

function mapBackendCircle(c: BackendCircleDto): Circle {
  const validIcons = new Set<CircleIconName>([
    'cpu',
    'code',
    'brain',
    'globe',
    'trophy',
    'palette',
    'camera',
    'book',
    'music',
    'rocket',
  ]);
  const icon = validIcons.has(c.image as CircleIconName)
    ? (c.image as CircleIconName)
    : 'cpu';

  return {
    id: String(c.id),
    name: c.circle_name,
    category: c.category,
    description: c.description,
    icon,
    activities:
      Array.isArray(c.activities) && c.activities.length > 0
        ? c.activities
        : DEFAULT_ACTIVITIES_BY_CATEGORY[c.category] || [
            'Community discussions & workshops',
            'Member events & collaborative projects',
          ],
    members: Array.isArray(c.members) ? c.members.map(String) : [],
    followers: Array.isArray(c.followers) ? c.followers.map(String) : [],
    createdAt: normalizeTimestamp(c.created_at),
  };
}

function mapBackendEvent(ev: BackendEventDto): CircleEvent {
  const { startsAt, endsAt } = parseEventDateTime(ev.event_date, ev.event_time);
  return {
    id: String(ev.id),
    circleId: String(ev.circle_id),
    title: ev.event_title,
    description: ev.description,
    location: ev.location,
    startsAt,
    endsAt,
    eventTimeLabel: ev.event_time,
    status: ev.status === 'past' ? 'past' : 'upcoming',
    participants: Array.isArray(ev.participants) ? ev.participants.map(String) : [],
  };
}

function mapBackendAnnouncement(a: BackendAnnouncementDto): CircleAnnouncement {
  return {
    id: String(a.id),
    circleId: String(a.circle_id),
    title: a.title,
    content: a.description,
    authorId: a.user_id ? String(a.user_id) : undefined,
    createdAt: normalizeTimestamp(a.created_at),
  };
}

export const circleService = {
  async getCircles(): Promise<Circle[]> {
    const res = await apiRequest<{ circles: BackendCircleDto[] }>('/circles');
    return res.circles.map(mapBackendCircle);
  },

  async toggleJoinCircle(
    circleId: string,
    _userId: string,
    isCurrentlyMember = false
  ): Promise<Circle> {
    const res = await apiRequest<{ circle: BackendCircleDto }>(
      `/circles/${circleId}/join`,
      {
        method: isCurrentlyMember ? 'DELETE' : 'POST',
      }
    );
    return mapBackendCircle(res.circle);
  },

  async toggleFollowCircle(
    circleId: string,
    _userId: string,
    isCurrentlyFollowing = false
  ): Promise<Circle> {
    const res = await apiRequest<{ circle: BackendCircleDto }>(
      `/circles/${circleId}/follow`,
      {
        method: isCurrentlyFollowing ? 'DELETE' : 'POST',
      }
    );
    return mapBackendCircle(res.circle);
  },

  async getEvents(): Promise<CircleEvent[]> {
    const res = await apiRequest<{ events: BackendEventDto[] }>('/events');
    return res.events.map(mapBackendEvent);
  },

  async toggleEventRegistration(
    eventId: string,
    _userId: string,
    isCurrentlyRegistered = false
  ): Promise<CircleEvent> {
    const res = await apiRequest<{ event: BackendEventDto }>(
      `/events/${eventId}/register`,
      {
        method: isCurrentlyRegistered ? 'DELETE' : 'POST',
      }
    );
    return mapBackendEvent(res.event);
  },

  async getAnnouncements(): Promise<CircleAnnouncement[]> {
    const res = await apiRequest<{ announcements: BackendAnnouncementDto[] }>(
      '/announcements'
    );
    return res.announcements.map(mapBackendAnnouncement);
  },

  async createAnnouncement(
    _authorId: string,
    payload: CreateAnnouncementPayload
  ): Promise<CircleAnnouncement> {
    const res = await apiRequest<{ announcement: BackendAnnouncementDto }>(
      `/circles/${payload.circleId}/announcements`,
      {
        method: 'POST',
        body: JSON.stringify({
          title: payload.title,
          description: payload.content,
        }),
      }
    );
    return mapBackendAnnouncement(res.announcement);
  },
};
