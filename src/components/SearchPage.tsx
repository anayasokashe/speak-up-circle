import {
  MapPin,
  MessageSquareText,
  Search,
  UserCheck,
  UserPlus,
  Users,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { useApp } from '../context/AppContext';
import { Avatar } from './Avatar';

export function SearchPage() {
  const {
    currentUser,
    users,
    posts,
    openUserProfile,
    openChatWithUser,
    toggleFollow,
  } = useApp();

  const [query, setQuery] = useState('');

  const otherUsers = useMemo(
    () => users.filter((u) => u.id !== currentUser?.id),
    [currentUser?.id, users]
  );

  const filteredUsers = useMemo(() => {
    const clean = query.trim().toLowerCase();
    if (!clean) {
      return otherUsers;
    }
    return otherUsers.filter(
      (u) =>
        u.name.toLowerCase().includes(clean) ||
        u.username.toLowerCase().includes(clean) ||
        u.bio.toLowerCase().includes(clean) ||
        u.location.toLowerCase().includes(clean)
    );
  }, [otherUsers, query]);

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            People
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Registered members appear here after creating an account.
          </p>
        </div>
        <span className="tabular-nums text-xs font-medium text-slate-500 dark:text-slate-400">
          {otherUsers.length} {otherUsers.length === 1 ? 'member' : 'members'}
        </span>
      </div>

      {/* Search Input */}
      <div className="mt-5">
        <div className="relative">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search registered members by name, @username, or city..."
            className="min-h-[48px] w-full rounded-2xl border border-slate-200 bg-white pl-12 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100"
          />
        </div>
      </div>

      {otherUsers.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-12 text-center dark:border-slate-800 dark:bg-slate-900">
          <Users className="mx-auto h-9 w-9 text-indigo-600 dark:text-indigo-400" />
          <h2 className="mt-3 font-display text-lg font-semibold text-slate-900 dark:text-white">
            No members yet
          </h2>
          <p className="mx-auto mt-1.5 max-w-md text-sm text-slate-500 dark:text-slate-400">
            Other people will appear here once they create their own Speak Up Circle
            accounts and sign up.
          </p>
        </div>
      ) : filteredUsers.length > 0 ? (
        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
          {filteredUsers.map((member) => {
            const isFollowing = currentUser?.following.includes(member.id) ?? false;
            const memberPostCount = posts.filter((p) => p.authorId === member.id).length;

            return (
              <div
                key={member.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 transition-colors hover:border-indigo-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-700"
              >
                <div>
                  <button
                    type="button"
                    onClick={() => openUserProfile(member.id)}
                    className="flex min-w-0 items-center gap-3 text-left"
                  >
                    <Avatar src={member.avatarUrl} name={member.name} size="lg" />
                    <div className="min-w-0">
                      <h2 className="truncate font-display text-base font-semibold text-slate-900 hover:text-indigo-600 dark:text-white dark:hover:text-indigo-400">
                        {member.name}
                      </h2>
                      <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                        @{member.username}
                      </p>
                      {member.location && (
                        <p className="mt-1 flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
                          <MapPin className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
                          <span className="truncate">{member.location}</span>
                        </p>
                      )}
                    </div>
                  </button>

                  {member.bio && (
                    <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                      {member.bio}
                    </p>
                  )}
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3.5 dark:border-slate-800">
                  <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                    <span>{member.followers.length} followers</span>
                    <span aria-hidden="true">·</span>
                    <span>{memberPostCount} posts</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => openChatWithUser(member.id)}
                      className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-indigo-300 hover:text-indigo-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                    >
                      <MessageSquareText className="h-3.5 w-3.5" />
                      <span>Message</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => void toggleFollow(member.id)}
                      className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                        isFollowing
                          ? 'bg-indigo-50 text-indigo-700 hover:bg-indigo-100 dark:bg-indigo-950/70 dark:text-indigo-300'
                          : 'bg-indigo-600 text-white hover:bg-indigo-500'
                      }`}
                    >
                      {isFollowing ? (
                        <UserCheck className="h-3.5 w-3.5" />
                      ) : (
                        <UserPlus className="h-3.5 w-3.5" />
                      )}
                      <span>{isFollowing ? 'Following' : 'Follow'}</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-10 text-center dark:border-slate-800 dark:bg-slate-900">
          <Search className="mx-auto h-8 w-8 text-indigo-600 dark:text-indigo-400" />
          <h2 className="mt-3 font-display text-base font-semibold text-slate-900 dark:text-white">
            No matching members
          </h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Try searching a different name, username, or city.
          </p>
          <button
            type="button"
            onClick={() => setQuery('')}
            className="mt-4 inline-flex min-h-[40px] items-center rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500"
          >
            Clear Search
          </button>
        </div>
      )}
    </div>
  );
}
