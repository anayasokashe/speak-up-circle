import { Calendar, Compass, MessageSquarePlus } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useApp } from '../context/AppContext';
import type { PostTopic } from '../types';
import { formatEventDate } from '../utils/dateTime';
import { CircleIcon } from './CircleIcon';
import { PostCard } from './PostCard';
import { PostComposer } from './PostComposer';

const FILTER_TOPICS: PostTopic[] = [
  'All',
  'Community',
  'Ideas',
  'Questions',
  'Updates',
];

export function FeedPage() {
  const {
    posts,
    circles,
    events,
    now,
    navigateTo,
    openCircleDetails,
  } = useApp();
  const [selectedTopic, setSelectedTopic] = useState<PostTopic>('All');

  const filteredPosts = useMemo(() => {
    if (selectedTopic === 'All') {
      return posts;
    }
    return posts.filter((p) => p.topic === selectedTopic);
  }, [posts, selectedTopic]);

  const upcomingEvents = useMemo(
    () =>
      events
        .filter((ev) => new Date(ev.startsAt).getTime() >= now.getTime())
        .sort(
          (a, b) =>
            new Date(a.startsAt).getTime() - new Date(b.startsAt).getTime()
        )
        .slice(0, 3),
    [events, now]
  );

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Main Feed Column */}
        <div className="space-y-5 lg:col-span-8">
          <div>
            <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              Community Feed
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Share updates, ask questions, and start discussions across Speak Up Circle.
            </p>
          </div>

          <PostComposer />

          {/* Topic Filter Tabs */}
          <div className="flex items-center gap-1 overflow-x-auto rounded-xl border border-slate-200 bg-white p-1.5 dark:border-slate-800 dark:bg-slate-900">
            {FILTER_TOPICS.map((topic) => (
              <button
                key={topic}
                type="button"
                onClick={() => setSelectedTopic(topic)}
                className={`min-h-[38px] rounded-lg px-3.5 py-1.5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                  selectedTopic === topic
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white'
                }`}
              >
                {topic}
              </button>
            ))}
          </div>

          {/* Posts Stream or Clean Empty State */}
          {filteredPosts.length > 0 ? (
            <div className="space-y-4">
              {filteredPosts.map((post) => (
                <PostCard key={post.id} post={post} />
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center dark:border-slate-800 dark:bg-slate-900">
              <MessageSquarePlus className="mx-auto h-8 w-8 text-indigo-600 dark:text-indigo-400" />
              <h2 className="mt-3 font-display text-base font-semibold text-slate-900 dark:text-white">
                {selectedTopic === 'All'
                  ? 'No posts yet'
                  : `No posts in ${selectedTopic} yet`}
              </h2>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                Be the first to publish a post above and start the conversation.
              </p>
              {selectedTopic !== 'All' && (
                <button
                  type="button"
                  onClick={() => setSelectedTopic('All')}
                  className="mt-4 inline-flex min-h-[40px] items-center rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500"
                >
                  Show All Posts
                </button>
              )}
            </div>
          )}
        </div>

        {/* Right Circles & Events Column (Desktop) */}
        <aside className="hidden lg:col-span-4 lg:block">
          <div className="sticky top-6 space-y-5">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                  Featured Circles
                </h2>
                <button
                  type="button"
                  onClick={() => navigateTo('circles')}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-500 dark:text-indigo-400"
                >
                  <Compass className="h-3.5 w-3.5" />
                  <span>Explore all</span>
                </button>
              </div>

              <div className="mt-4 divide-y divide-slate-100 dark:divide-slate-800">
                {circles.slice(0, 4).map((circle) => (
                  <button
                    key={circle.id}
                    type="button"
                    onClick={() => openCircleDetails(circle.id)}
                    className="flex w-full items-center gap-3 py-3 text-left first:pt-0 last:pb-0"
                  >
                    <CircleIcon
                      icon={circle.icon}
                      category={circle.category}
                      size="sm"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-slate-900 hover:text-indigo-600 dark:text-slate-100 dark:hover:text-indigo-400">
                        {circle.name}
                      </p>
                      <p className="truncate text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                        {circle.category} · {circle.members.length} members
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                  Upcoming Events
                </h2>
                <button
                  type="button"
                  onClick={() => navigateTo('events')}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-500 dark:text-indigo-400"
                >
                  <Calendar className="h-3.5 w-3.5" />
                  <span>View all</span>
                </button>
              </div>

              <div className="mt-4 space-y-3">
                {upcomingEvents.map((ev) => (
                  <button
                    key={ev.id}
                    type="button"
                    onClick={() => navigateTo('events')}
                    className="block w-full rounded-xl border border-slate-100 bg-slate-50 p-3 text-left transition-colors hover:border-indigo-200 hover:bg-indigo-50/40 dark:border-slate-800 dark:bg-slate-950/60 dark:hover:border-indigo-800"
                  >
                    <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      {ev.title}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                      {formatEventDate(ev.startsAt)} · {ev.participants.length}{' '}
                      participants
                    </p>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
