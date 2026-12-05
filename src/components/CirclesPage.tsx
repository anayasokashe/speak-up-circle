import {
  ArrowLeft,
  ArrowRight,
  Bell,
  Calendar,
  Check,
  Clock,
  Compass,
  MapPin,
  Megaphone,
  Plus,
  Search,
  Sparkles,
  UserCheck,
  UserPlus,
  Users,
} from 'lucide-react';
import React, { useMemo, useState } from 'react';
import { useApp } from '../context/AppContext';
import type { CircleCategory } from '../types';
import { getCategoryAccent } from '../utils/circleTheme';
import {
  formatEventDate,
  formatEventTimeRange,
  formatPostTimestamp,
} from '../utils/dateTime';
import { CircleIcon } from './CircleIcon';

const CATEGORIES: CircleCategory[] = [
  'All',
  'Technology',
  'Coding',
  'AI & ML',
  'Web Development',
  'Sports',
  'Arts',
  'Photography',
  'Reading',
  'Music',
  'Entrepreneurship',
];

export function CirclesPage() {
  const {
    currentUser,
    circles,
    events,
    announcements,
    now,
    selectedCircleId,
    openCircleDetails,
    toggleJoinCircle,
    toggleFollowCircle,
    toggleEventRegistration,
    createAnnouncement,
    getUserById,
    getCircleById,
    navigateTo,
    showToast,
  } = useApp();

  const [activeTab, setActiveTab] = useState<'explore' | 'my' | 'announcements'>(
    'explore'
  );
  const [selectedCategory, setSelectedCategory] = useState<CircleCategory>('All');
  const [searchQuery, setSearchQuery] = useState('');

  const [annCircleId, setAnnCircleId] = useState('');
  const [annTitle, setAnnTitle] = useState('');
  const [annContent, setAnnContent] = useState('');
  const [postingAnn, setPostingAnn] = useState(false);

  const selectedCircle = useMemo(
    () => (selectedCircleId ? circles.find((c) => c.id === selectedCircleId) || null : null),
    [circles, selectedCircleId]
  );

  const myCircles = useMemo(() => {
    if (!currentUser) {
      return [];
    }
    return circles.filter(
      (c) =>
        c.members.includes(currentUser.id) || c.followers.includes(currentUser.id)
    );
  }, [circles, currentUser]);

  const joinedCircles = useMemo(() => {
    if (!currentUser) {
      return [];
    }
    return circles.filter((c) => c.members.includes(currentUser.id));
  }, [circles, currentUser]);

  const filteredCircles = useMemo(() => {
    const baseList = activeTab === 'my' ? myCircles : circles;
    const q = searchQuery.trim().toLowerCase();

    return baseList.filter((circle) => {
      const matchesCategory =
        selectedCategory === 'All' || circle.category === selectedCategory;
      const matchesQuery =
        !q ||
        circle.name.toLowerCase().includes(q) ||
        circle.description.toLowerCase().includes(q) ||
        circle.category.toLowerCase().includes(q);
      return matchesCategory && matchesQuery;
    });
  }, [activeTab, circles, myCircles, searchQuery, selectedCategory]);

  const handleCreateAnnouncement = async (
    e: React.FormEvent,
    targetCircleId: string
  ) => {
    e.preventDefault();
    if (!targetCircleId || !annTitle.trim() || !annContent.trim() || postingAnn) {
      return;
    }
    setPostingAnn(true);
    try {
      await createAnnouncement({
        circleId: targetCircleId,
        title: annTitle,
        content: annContent,
      });
      setAnnTitle('');
      setAnnContent('');
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Unable to post announcement.',
        'error'
      );
    } finally {
      setPostingAnn(false);
    }
  };

  // CIRCLE DETAILS VIEW
  if (selectedCircle && currentUser) {
    const isMember = selectedCircle.members.includes(currentUser.id);
    const isFollowing = selectedCircle.followers.includes(currentUser.id);
    const accent = getCategoryAccent(selectedCircle.category);

    const circleEvents = events.filter((ev) => ev.circleId === selectedCircle.id);
    const upcomingEvents = circleEvents.filter((ev) =>
      ev.status ? ev.status !== 'past' : new Date(ev.startsAt).getTime() >= now.getTime()
    );
    const pastEvents = circleEvents.filter((ev) =>
      ev.status ? ev.status === 'past' : new Date(ev.startsAt).getTime() < now.getTime()
    );
    const circleAnnouncements = announcements.filter(
      (a) => a.circleId === selectedCircle.id
    );

    return (
      <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={() => openCircleDetails(null)}
          className="mb-4 inline-flex min-h-[38px] items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-1.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Circles</span>
        </button>

        {/* Circle Overview Card with Category Accent Strip */}
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
          <div className={`h-2.5 w-full bg-gradient-to-r ${accent.bannerGradient}`} />
          <div className="p-5 sm:p-7">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
              <div className="flex items-start gap-4">
                <CircleIcon
                  icon={selectedCircle.icon}
                  category={selectedCircle.category}
                  size="lg"
                />
                <div className="min-w-0">
                  <p className={`text-xs font-semibold ${accent.labelText}`}>
                    {selectedCircle.category}
                  </p>
                  <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                    {selectedCircle.name}
                  </h1>
                  <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    {selectedCircle.description}
                  </p>

                  <div className="mt-4 flex flex-wrap items-center gap-5 text-sm text-slate-600 dark:text-slate-400">
                    <span className="inline-flex items-center gap-1.5 tabular-nums">
                      <Users className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                      <strong className="font-semibold text-slate-900 dark:text-white">
                        {selectedCircle.members.length}
                      </strong>{' '}
                      {selectedCircle.members.length === 1 ? 'member' : 'members'}
                    </span>
                    <span className="inline-flex items-center gap-1.5 tabular-nums">
                      <Bell className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                      <strong className="font-semibold text-slate-900 dark:text-white">
                        {selectedCircle.followers.length}
                      </strong>{' '}
                      {selectedCircle.followers.length === 1 ? 'follower' : 'followers'}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={() => void toggleFollowCircle(selectedCircle.id)}
                  className={`inline-flex min-h-[42px] items-center gap-2 rounded-xl border px-4 py-2 text-sm font-semibold transition-colors whitespace-nowrap ${
                    isFollowing
                      ? 'border-indigo-200 bg-indigo-50 text-indigo-700 hover:bg-indigo-100 dark:border-indigo-800 dark:bg-indigo-950/70 dark:text-indigo-300'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-indigo-300 hover:text-indigo-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-indigo-600'
                  }`}
                >
                  {isFollowing ? (
                    <Check className="h-4 w-4" />
                  ) : (
                    <Bell className="h-4 w-4" />
                  )}
                  <span>{isFollowing ? 'Following Circle' : 'Follow Circle'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => void toggleJoinCircle(selectedCircle.id)}
                  className={`inline-flex min-h-[42px] items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition-colors whitespace-nowrap ${
                    isMember
                      ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200 hover:bg-emerald-100 dark:bg-emerald-950/70 dark:text-emerald-300 dark:ring-emerald-800'
                      : 'bg-indigo-600 text-white hover:bg-indigo-500'
                  }`}
                >
                  {isMember ? (
                    <UserCheck className="h-4 w-4" />
                  ) : (
                    <UserPlus className="h-4 w-4" />
                  )}
                  <span>{isMember ? 'Joined Circle' : 'Join Circle'}</span>
                </button>
              </div>
            </div>
          </div>
        </section>

        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Events Column */}
          <div className="space-y-6 lg:col-span-7">
            <section className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                  Upcoming Events
                </h2>
                <span className="tabular-nums text-xs font-medium text-slate-500 dark:text-slate-400">
                  {upcomingEvents.length} scheduled
                </span>
              </div>

              {upcomingEvents.length > 0 ? (
                <div className="mt-4 space-y-3">
                  {upcomingEvents.map((ev) => {
                    const isRegistered = ev.participants.includes(currentUser.id);
                    return (
                      <div
                        key={ev.id}
                        className="rounded-xl border border-slate-200 p-4 dark:border-slate-800 dark:bg-slate-950/50"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div className="min-w-0 flex-1">
                            <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                              {ev.title}
                            </h3>
                            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                              {ev.description}
                            </p>
                            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-500 dark:text-slate-400">
                              <span className="inline-flex items-center gap-1.5">
                                <Calendar className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
                                <span>{formatEventDate(ev.startsAt)}</span>
                              </span>
                              <span className="inline-flex items-center gap-1.5 tabular-nums">
                                <Clock className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
                                <span>
                                  {ev.eventTimeLabel ||
                                    formatEventTimeRange(ev.startsAt, ev.endsAt)}
                                </span>
                              </span>
                              <span className="inline-flex items-center gap-1.5">
                                <MapPin className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
                                <span>{ev.location}</span>
                              </span>
                            </div>
                          </div>

                          <div className="flex flex-col items-end gap-2 shrink-0">
                            <button
                              type="button"
                              onClick={() => void toggleEventRegistration(ev.id)}
                              className={`min-h-[38px] rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                                isRegistered
                                  ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200 hover:bg-emerald-100 dark:bg-emerald-950/70 dark:text-emerald-300 dark:ring-emerald-800'
                                  : 'bg-indigo-600 text-white hover:bg-indigo-500'
                              }`}
                            >
                              {isRegistered ? 'Registered' : 'Register'}
                            </button>
                            <span className="tabular-nums text-xs text-slate-500 dark:text-slate-400">
                              {ev.participants.length}{' '}
                              {ev.participants.length === 1
                                ? 'participant'
                                : 'participants'}
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">
                  No upcoming events scheduled in this circle yet.
                </p>
              )}
            </section>

            <section className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                  Past Events
                </h2>
                <span className="tabular-nums text-xs font-medium text-slate-500 dark:text-slate-400">
                  {pastEvents.length} completed
                </span>
              </div>

              {pastEvents.length > 0 ? (
                <div className="mt-4 space-y-3">
                  {pastEvents.map((ev) => (
                    <div
                      key={ev.id}
                      className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-950/60"
                    >
                      <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
                        {ev.title}
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                        {ev.description}
                      </p>
                      <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                        <span>{formatEventDate(ev.startsAt)}</span>
                        <span aria-hidden="true">·</span>
                        <span>{ev.location}</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">
                          {ev.participants.length} participants
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">
                  No past events recorded for this circle yet.
                </p>
              )}
            </section>
          </div>

          {/* Activities & Announcements Column */}
          <div className="space-y-6 lg:col-span-5">
            <section className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center gap-2">
                <Sparkles className={`h-4 w-4 ${accent.labelText}`} />
                <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                  Circle Activities
                </h2>
              </div>
              <ul className="mt-3 space-y-2.5">
                {selectedCircle.activities.map((activity) => (
                  <li
                    key={activity}
                    className="rounded-xl border border-slate-100 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-700 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-300"
                  >
                    {activity}
                  </li>
                ))}
              </ul>
            </section>

            <section className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center gap-2">
                <Megaphone className={`h-4 w-4 ${accent.labelText}`} />
                <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                  Announcements
                </h2>
              </div>

              {isMember && (
                <form
                  onSubmit={(e) => void handleCreateAnnouncement(e, selectedCircle.id)}
                  className="mt-4 space-y-2.5 rounded-xl border border-indigo-200 bg-indigo-50/50 p-3.5 dark:border-indigo-900/60 dark:bg-indigo-950/30"
                >
                  <p className="text-xs font-semibold text-indigo-900 dark:text-indigo-200">
                    Share a circle announcement
                  </p>
                  <input
                    type="text"
                    required
                    value={annTitle}
                    onChange={(e) => setAnnTitle(e.target.value)}
                    placeholder="Announcement title..."
                    className="min-h-[38px] w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                  />
                  <textarea
                    rows={2}
                    required
                    value={annContent}
                    onChange={(e) => setAnnContent(e.target.value)}
                    placeholder="Write details for members..."
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                  />
                  <button
                    type="submit"
                    disabled={postingAnn}
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-indigo-500 disabled:opacity-50"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>{postingAnn ? 'Posting...' : 'Post Announcement'}</span>
                  </button>
                </form>
              )}

              {circleAnnouncements.length > 0 ? (
                <div className="mt-4 space-y-3">
                  {circleAnnouncements.map((item) => {
                    const author = item.authorId ? getUserById(item.authorId) : null;
                    return (
                      <div
                        key={item.id}
                        className="rounded-xl border border-slate-200 p-3.5 dark:border-slate-800 dark:bg-slate-950/40"
                      >
                        <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
                          {item.title}
                        </h3>
                        <p className="mt-1 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                          {item.content}
                        </p>
                        <p className="mt-2 tabular-nums text-xs text-slate-400">
                          {author ? `${author.name} · ` : `${selectedCircle.name} · `}
                          {formatPostTimestamp(item.createdAt, now)}
                        </p>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">
                  No announcements in this circle yet.
                </p>
              )}
            </section>
          </div>
        </div>
      </div>
    );
  }

  // MAIN CIRCLES DIRECTORY
  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Circles
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Discover communities, join circles, follow updates, and participate in events.
          </p>
        </div>

        <button
          type="button"
          onClick={() => navigateTo('events')}
          className="inline-flex min-h-[40px] items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-indigo-500 whitespace-nowrap shrink-0"
        >
          <Calendar className="h-4 w-4" />
          <span>Upcoming Events</span>
        </button>
      </div>

      {/* Top Section Tabs */}
      <div className="mt-5 flex flex-wrap items-center gap-1 rounded-xl border border-slate-200 bg-white p-1.5 dark:border-slate-800 dark:bg-slate-900">
        <button
          type="button"
          onClick={() => setActiveTab('explore')}
          className={`min-h-[40px] rounded-lg px-4 py-2 text-sm font-semibold transition-colors whitespace-nowrap ${
            activeTab === 'explore'
              ? 'bg-indigo-600 text-white'
              : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white'
          }`}
        >
          Explore Circles ({circles.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('my')}
          className={`min-h-[40px] rounded-lg px-4 py-2 text-sm font-semibold transition-colors whitespace-nowrap ${
            activeTab === 'my'
              ? 'bg-indigo-600 text-white'
              : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white'
          }`}
        >
          My Circles ({myCircles.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('announcements')}
          className={`min-h-[40px] rounded-lg px-4 py-2 text-sm font-semibold transition-colors whitespace-nowrap ${
            activeTab === 'announcements'
              ? 'bg-indigo-600 text-white'
              : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white'
          }`}
        >
          Announcements ({announcements.length})
        </button>
      </div>

      {activeTab === 'announcements' ? (
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-8">
            {announcements.length > 0 ? (
              announcements.map((item) => {
                const circle = getCircleById(item.circleId);
                const author = item.authorId ? getUserById(item.authorId) : null;
                const accent = getCategoryAccent(circle?.category);
                return (
                  <article
                    key={item.id}
                    className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => circle && openCircleDetails(circle.id)}
                        className={`text-xs font-semibold ${accent.labelText}`}
                      >
                        {circle?.name || 'Circle Announcement'} · {circle?.category}
                      </button>
                      <span className="tabular-nums text-xs text-slate-400">
                        {formatPostTimestamp(item.createdAt, now)}
                      </span>
                    </div>
                    <h2 className="mt-2 font-display text-base font-bold text-slate-900 dark:text-white">
                      {item.title}
                    </h2>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                      {item.content}
                    </p>
                    {author && (
                      <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                        Posted by {author.name}
                      </p>
                    )}
                  </article>
                );
              })
            ) : (
              <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center dark:border-slate-800 dark:bg-slate-900">
                <Megaphone className="mx-auto h-8 w-8 text-indigo-600 dark:text-indigo-400" />
                <h2 className="mt-3 font-display text-base font-semibold text-slate-900 dark:text-white">
                  No announcements yet
                </h2>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                  Announcements from joined circles will appear here.
                </p>
              </div>
            )}
          </div>

          <aside className="lg:col-span-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
                Post an Announcement
              </h2>
              {joinedCircles.length > 0 ? (
                <form
                  onSubmit={(e) =>
                    void handleCreateAnnouncement(
                      e,
                      annCircleId || joinedCircles[0].id
                    )
                  }
                  className="mt-4 space-y-3"
                >
                  <div>
                    <label
                      htmlFor="ann-circle"
                      className="block text-xs font-medium text-slate-700 dark:text-slate-300"
                    >
                      Select Joined Circle
                    </label>
                    <select
                      id="ann-circle"
                      value={annCircleId || joinedCircles[0].id}
                      onChange={(e) => setAnnCircleId(e.target.value)}
                      className="mt-1 min-h-[40px] w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                    >
                      {joinedCircles.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <input
                    type="text"
                    required
                    value={annTitle}
                    onChange={(e) => setAnnTitle(e.target.value)}
                    placeholder="Announcement title"
                    className="min-h-[40px] w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                  />
                  <textarea
                    rows={3}
                    required
                    value={annContent}
                    onChange={(e) => setAnnContent(e.target.value)}
                    placeholder="Write your announcement..."
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                  />
                  <button
                    type="submit"
                    disabled={postingAnn}
                    className="min-h-[40px] w-full rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500 disabled:opacity-50"
                  >
                    {postingAnn ? 'Publishing...' : 'Publish Announcement'}
                  </button>
                </form>
              ) : (
                <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                  Join a circle first to share announcements with its members.
                </p>
              )}
            </div>
          </aside>
        </div>
      ) : (
        <>
          <div className="mt-5 space-y-3">
            <div className="relative">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search circles by name, topic, or category..."
                className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-white pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100"
              />
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
              {CATEGORIES.map((category) => {
                const accent = getCategoryAccent(category);
                return (
                  <button
                    key={category}
                    type="button"
                    onClick={() => setSelectedCategory(category)}
                    className={`min-h-[36px] rounded-xl border px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                      selectedCategory === category
                        ? accent.activeChip
                        : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-900 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-slate-700 dark:hover:text-white'
                    }`}
                  >
                    {category}
                  </button>
                );
              })}
            </div>
          </div>

          {filteredCircles.length > 0 ? (
            <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {filteredCircles.map((circle) => {
                const isMember = currentUser
                  ? circle.members.includes(currentUser.id)
                  : false;
                const isFollowing = currentUser
                  ? circle.followers.includes(currentUser.id)
                  : false;
                const upcomingCount = events.filter(
                  (ev) =>
                    ev.circleId === circle.id &&
                    (ev.status
                      ? ev.status !== 'past'
                      : new Date(ev.startsAt).getTime() >= now.getTime())
                ).length;
                const accent = getCategoryAccent(circle.category);

                return (
                  <article
                    key={circle.id}
                    className="flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200 bg-white transition-transform duration-150 hover:-translate-y-0.5 hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-700"
                  >
                    <div className={`h-1.5 w-full bg-gradient-to-r ${accent.bannerGradient}`} />
                    <div className="flex flex-1 flex-col justify-between p-5">
                      <div>
                        <div className="flex items-start justify-between gap-3">
                          <CircleIcon
                            icon={circle.icon}
                            category={circle.category}
                            size="md"
                          />
                          <span className={`text-xs font-semibold ${accent.labelText}`}>
                            {circle.category}
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={() => openCircleDetails(circle.id)}
                          className="mt-3.5 block text-left"
                        >
                          <h2 className="font-display text-lg font-bold text-slate-900 hover:text-indigo-600 dark:text-white dark:hover:text-indigo-400">
                            {circle.name}
                          </h2>
                        </button>

                        <p className="mt-1.5 line-clamp-3 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                          {circle.description}
                        </p>
                      </div>

                      <div className="mt-4 space-y-3 border-t border-slate-100 pt-3.5 dark:border-slate-800">
                        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                          <span>{circle.members.length} members</span>
                          <span aria-hidden="true">·</span>
                          <span>{circle.followers.length} followers</span>
                          <span aria-hidden="true">·</span>
                          <span>{upcomingCount} upcoming</span>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() => void toggleJoinCircle(circle.id)}
                            className={`min-h-[38px] flex-1 rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                              isMember
                                ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200 hover:bg-emerald-100 dark:bg-emerald-950/70 dark:text-emerald-300 dark:ring-emerald-800'
                                : 'bg-indigo-600 text-white hover:bg-indigo-500'
                            }`}
                          >
                            {isMember ? 'Joined' : 'Join Circle'}
                          </button>

                          <button
                            type="button"
                            onClick={() => void toggleFollowCircle(circle.id)}
                            className={`min-h-[38px] rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                              isFollowing
                                ? 'border-indigo-200 bg-indigo-50 text-indigo-700 dark:border-indigo-800 dark:bg-indigo-950/70 dark:text-indigo-300'
                                : 'border-slate-200 bg-white text-slate-700 hover:border-indigo-300 hover:text-indigo-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
                            }`}
                          >
                            {isFollowing ? 'Following' : 'Follow'}
                          </button>

                          <button
                            type="button"
                            onClick={() => openCircleDetails(circle.id)}
                            aria-label={`Open ${circle.name}`}
                            className="inline-flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-xl border border-slate-200 text-slate-600 transition-colors hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-600 dark:border-slate-700 dark:text-slate-300 dark:hover:border-indigo-700 dark:hover:bg-indigo-950/60 dark:hover:text-indigo-400"
                          >
                            <ArrowRight className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-10 text-center dark:border-slate-800 dark:bg-slate-900">
              <Compass className="mx-auto h-8 w-8 text-indigo-600 dark:text-indigo-400" />
              <h2 className="mt-3 font-display text-base font-semibold text-slate-900 dark:text-white">
                {activeTab === 'my'
                  ? 'No circles joined or followed yet'
                  : 'No circles match your filter'}
              </h2>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                {activeTab === 'my'
                  ? 'Explore circles across Technology, Coding, AI & ML, Arts, Sports, and more.'
                  : 'Try selecting All categories or clearing your search.'}
              </p>
              <button
                type="button"
                onClick={() => {
                  setActiveTab('explore');
                  setSelectedCategory('All');
                  setSearchQuery('');
                }}
                className="mt-4 inline-flex min-h-[40px] items-center rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500"
              >
                Explore Circles
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
