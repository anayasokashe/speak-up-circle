import {
  Calendar,
  CheckCircle2,
  Clock,
  MapPin,
  Users,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { useApp } from '../context/AppContext';
import { getCategoryAccent } from '../utils/circleTheme';
import { formatEventDate, formatEventTimeRange } from '../utils/dateTime';
import { CircleIcon } from './CircleIcon';

export function EventsPage() {
  const {
    currentUser,
    events,
    now,
    getCircleById,
    openCircleDetails,
    toggleEventRegistration,
  } = useApp();

  const [tab, setTab] = useState<'upcoming' | 'past' | 'registered'>('upcoming');

  const upcomingEvents = useMemo(
    () =>
      events
        .filter((ev) =>
          ev.status ? ev.status !== 'past' : new Date(ev.startsAt).getTime() >= now.getTime()
        )
        .sort(
          (a, b) =>
            new Date(a.startsAt).getTime() - new Date(b.startsAt).getTime()
        ),
    [events, now]
  );

  const pastEvents = useMemo(
    () =>
      events
        .filter((ev) =>
          ev.status ? ev.status === 'past' : new Date(ev.startsAt).getTime() < now.getTime()
        )
        .sort(
          (a, b) =>
            new Date(b.startsAt).getTime() - new Date(a.startsAt).getTime()
        ),
    [events, now]
  );

  const registeredEvents = useMemo(() => {
    if (!currentUser) {
      return [];
    }
    return events
      .filter((ev) => ev.participants.includes(currentUser.id))
      .sort(
        (a, b) => new Date(a.startsAt).getTime() - new Date(b.startsAt).getTime()
      );
  }, [currentUser, events]);

  const displayedEvents =
    tab === 'upcoming'
      ? upcomingEvents
      : tab === 'past'
        ? pastEvents
        : registeredEvents;

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 lg:px-8">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          Events
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Explore upcoming workshops, sessions, and exhibitions across circles.
        </p>
      </div>

      {/* Event Section Tabs */}
      <div className="mt-5 flex flex-wrap items-center gap-1 rounded-xl border border-slate-200 bg-white p-1.5 dark:border-slate-800 dark:bg-slate-900">
        <button
          type="button"
          onClick={() => setTab('upcoming')}
          className={`min-h-[40px] rounded-lg px-4 py-2 text-sm font-semibold transition-colors whitespace-nowrap ${
            tab === 'upcoming'
              ? 'bg-indigo-600 text-white'
              : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white'
          }`}
        >
          Upcoming Events ({upcomingEvents.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('past')}
          className={`min-h-[40px] rounded-lg px-4 py-2 text-sm font-semibold transition-colors whitespace-nowrap ${
            tab === 'past'
              ? 'bg-indigo-600 text-white'
              : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white'
          }`}
        >
          Past Events ({pastEvents.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('registered')}
          className={`min-h-[40px] rounded-lg px-4 py-2 text-sm font-semibold transition-colors whitespace-nowrap ${
            tab === 'registered'
              ? 'bg-indigo-600 text-white'
              : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white'
          }`}
        >
          My Registrations ({registeredEvents.length})
        </button>
      </div>

      {/* Events List */}
      {displayedEvents.length > 0 ? (
        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
          {displayedEvents.map((ev) => {
            const circle = getCircleById(ev.circleId);
            const isPast = ev.status
              ? ev.status === 'past'
              : new Date(ev.startsAt).getTime() < now.getTime();
            const isRegistered = currentUser
              ? ev.participants.includes(currentUser.id)
              : false;
            const accent = getCategoryAccent(circle?.category);

            return (
              <article
                key={ev.id}
                className="flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200 bg-white transition-transform duration-150 hover:-translate-y-0.5 hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-700"
              >
                <div className={`h-1.5 w-full bg-gradient-to-r ${accent.bannerGradient}`} />
                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        {circle && (
                          <CircleIcon
                            icon={circle.icon}
                            category={circle.category}
                            size="sm"
                          />
                        )}
                        <div>
                          <button
                            type="button"
                            onClick={() => circle && openCircleDetails(circle.id)}
                            className={`text-xs font-semibold ${accent.labelText}`}
                          >
                            {circle?.name || 'Circle Event'}
                          </button>
                          <p className="text-xs text-slate-400">
                            {circle?.category}
                          </p>
                        </div>
                      </div>

                      <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                        {isPast ? 'Completed' : 'Upcoming'}
                      </span>
                    </div>

                    <h2 className="mt-3.5 font-display text-lg font-bold text-slate-900 dark:text-white">
                      {ev.title}
                    </h2>

                    <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                      {ev.description}
                    </p>

                    <div className="mt-4 space-y-1.5 text-xs text-slate-600 dark:text-slate-400">
                      <div className="flex items-center gap-2">
                        <Calendar className="h-3.5 w-3.5 shrink-0 text-indigo-600 dark:text-indigo-400" />
                        <span>{formatEventDate(ev.startsAt)}</span>
                      </div>
                      <div className="flex items-center gap-2 tabular-nums">
                        <Clock className="h-3.5 w-3.5 shrink-0 text-indigo-600 dark:text-indigo-400" />
                        <span>
                          {ev.eventTimeLabel ||
                            formatEventTimeRange(ev.startsAt, ev.endsAt)}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <MapPin className="h-3.5 w-3.5 shrink-0 text-indigo-600 dark:text-indigo-400" />
                        <span>{ev.location}</span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-5 flex items-center justify-between gap-3 border-t border-slate-100 pt-3.5 dark:border-slate-800">
                    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-400 tabular-nums">
                      <Users className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
                      <span>
                        {ev.participants.length}{' '}
                        {ev.participants.length === 1 ? 'participant' : 'participants'}
                      </span>
                    </span>

                    {!isPast ? (
                      <button
                        type="button"
                        onClick={() => void toggleEventRegistration(ev.id)}
                        className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-xl px-4 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                          isRegistered
                            ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200 hover:bg-emerald-100 dark:bg-emerald-950/70 dark:text-emerald-300 dark:ring-emerald-800'
                            : 'bg-indigo-600 text-white hover:bg-indigo-500'
                        }`}
                      >
                        {isRegistered && <CheckCircle2 className="h-3.5 w-3.5" />}
                        <span>{isRegistered ? 'Registered' : 'Register'}</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => circle && openCircleDetails(circle.id)}
                        className="min-h-[38px] rounded-xl border border-slate-200 px-3.5 py-1.5 text-xs font-semibold text-slate-700 hover:border-indigo-300 hover:text-indigo-600 dark:border-slate-700 dark:text-slate-300"
                      >
                        View Circle
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-10 text-center dark:border-slate-800 dark:bg-slate-900">
          <Calendar className="mx-auto h-8 w-8 text-indigo-600 dark:text-indigo-400" />
          <h2 className="mt-3 font-display text-base font-semibold text-slate-900 dark:text-white">
            {tab === 'registered'
              ? 'No event registrations yet'
              : 'No events in this section'}
          </h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {tab === 'registered'
              ? 'Browse Upcoming Events and register to reserve your spot.'
              : 'New circle events will appear here when scheduled.'}
          </p>
          {tab === 'registered' && (
            <button
              type="button"
              onClick={() => setTab('upcoming')}
              className="mt-4 inline-flex min-h-[40px] items-center rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500"
            >
              Browse Upcoming Events
            </button>
          )}
        </div>
      )}
    </div>
  );
}
