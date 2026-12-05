import {
  ArrowLeft,
  Calendar,
  Check,
  LogOut,
  MapPin,
  MessageSquareText,
  Pencil,
  Trash2,
  Upload,
  UserCheck,
  UserPlus,
  X,
} from 'lucide-react';
import React, { useMemo, useRef, useState } from 'react';
import { useApp } from '../context/AppContext';
import { formatEventDate, formatJoinDate } from '../utils/dateTime';
import { Avatar } from './Avatar';
import { CircleIcon } from './CircleIcon';
import { PostCard } from './PostCard';

export function ProfilePage() {
  const {
    currentUser,
    viewedProfileId,
    posts,
    circles,
    events,
    getUserById,
    navigateTo,
    openCircleDetails,
    openChatWithUser,
    toggleFollow,
    updateProfile,
    logout,
    showToast,
  } = useApp();

  const targetUserId = viewedProfileId || currentUser?.id || '';
  const profileUser = getUserById(targetUserId) || currentUser;
  const isOwnProfile = Boolean(currentUser && profileUser && currentUser.id === profileUser.id);

  const [activeTab, setActiveTab] = useState<'circles' | 'posts' | 'liked'>('circles');
  const [isEditing, setIsEditing] = useState(false);

  const [editName, setEditName] = useState(profileUser?.name || '');
  const [editBio, setEditBio] = useState(profileUser?.bio || '');
  const [editLocation, setEditLocation] = useState(profileUser?.location || '');
  const [editAvatarUrl, setEditAvatarUrl] = useState(profileUser?.avatarUrl || '');
  const [saving, setSaving] = useState(false);

  const avatarFileInputRef = useRef<HTMLInputElement | null>(null);

  const authoredPosts = useMemo(() => {
    if (!profileUser) {
      return [];
    }
    return posts.filter((p) => p.authorId === profileUser.id);
  }, [posts, profileUser]);

  const likedPosts = useMemo(() => {
    if (!profileUser) {
      return [];
    }
    return posts.filter((p) => p.likes.includes(profileUser.id));
  }, [posts, profileUser]);

  const userCircles = useMemo(() => {
    if (!profileUser) {
      return [];
    }
    return circles.filter(
      (c) =>
        c.members.includes(profileUser.id) || c.followers.includes(profileUser.id)
    );
  }, [circles, profileUser]);

  const userEvents = useMemo(() => {
    if (!profileUser) {
      return [];
    }
    return events.filter((ev) => ev.participants.includes(profileUser.id));
  }, [events, profileUser]);

  if (!profileUser || !currentUser) {
    return null;
  }

  const isFollowing = currentUser.following.includes(profileUser.id);

  const openEditForm = () => {
    setEditName(profileUser.name);
    setEditBio(profileUser.bio);
    setEditLocation(profileUser.location);
    setEditAvatarUrl(profileUser.avatarUrl);
    setIsEditing(true);
  };

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) {
      return;
    }
    if (!file.type.startsWith('image/')) {
      showToast('Please choose an image file.', 'error');
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      showToast('Avatar image must be under 2 MB.', 'error');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setEditAvatarUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editName.trim() || saving) {
      return;
    }
    setSaving(true);
    try {
      await updateProfile({
        name: editName,
        bio: editBio,
        location: editLocation,
        avatarUrl: editAvatarUrl,
      });
      setIsEditing(false);
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Unable to update profile.',
        'error'
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-6 sm:px-6 lg:px-8">
      {!isOwnProfile && (
        <button
          type="button"
          onClick={() => navigateTo('search')}
          className="mb-4 inline-flex min-h-[38px] items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-1.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to People</span>
        </button>
      )}

      {/* Profile Header Card */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <div className="h-28 bg-gradient-to-r from-indigo-600 via-sky-500 to-teal-500 sm:h-36" />

        <div className="px-5 pb-6 sm:px-7">
          <div className="-mt-12 flex flex-wrap items-end justify-between gap-4">
            <div className="rounded-full bg-white p-1.5 shadow-sm dark:bg-slate-900">
              <Avatar src={profileUser.avatarUrl} name={profileUser.name} size="xl" />
            </div>

            <div className="flex flex-wrap items-center gap-2.5 pt-2">
              {isOwnProfile ? (
                <>
                  <button
                    type="button"
                    onClick={openEditForm}
                    className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition-colors hover:border-indigo-300 hover:text-indigo-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 whitespace-nowrap"
                  >
                    <Pencil className="h-4 w-4" />
                    <span>Edit Profile</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => void logout()}
                    className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-600 transition-colors hover:border-red-300 hover:bg-red-50 hover:text-red-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:border-red-900 dark:hover:bg-red-950/60 dark:hover:text-red-400 whitespace-nowrap"
                  >
                    <LogOut className="h-4 w-4" />
                    <span>Logout</span>
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => openChatWithUser(profileUser.id)}
                    className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition-colors hover:border-indigo-300 hover:text-indigo-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 whitespace-nowrap"
                  >
                    <MessageSquareText className="h-4 w-4" />
                    <span>Message</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => void toggleFollow(profileUser.id)}
                    className={`inline-flex min-h-[42px] items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition-colors whitespace-nowrap ${
                      isFollowing
                        ? 'bg-indigo-50 text-indigo-700 hover:bg-indigo-100 dark:bg-indigo-950/70 dark:text-indigo-300'
                        : 'bg-indigo-600 text-white hover:bg-indigo-500'
                    }`}
                  >
                    {isFollowing ? (
                      <UserCheck className="h-4 w-4" />
                    ) : (
                      <UserPlus className="h-4 w-4" />
                    )}
                    <span>{isFollowing ? 'Following' : 'Follow'}</span>
                  </button>
                </>
              )}
            </div>
          </div>

          <div className="mt-4">
            <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
              {profileUser.name}
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              @{profileUser.username}
            </p>

            {profileUser.bio && (
              <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-slate-700 dark:text-slate-300">
                {profileUser.bio}
              </p>
            )}

            <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-slate-500 dark:text-slate-400">
              {profileUser.location && (
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                  <span>{profileUser.location}</span>
                </span>
              )}
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                <span>Joined {formatJoinDate(profileUser.joinedAt)}</span>
              </span>
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-6 border-t border-slate-100 pt-4 text-sm dark:border-slate-800">
              <div>
                <span className="tabular-nums font-display font-bold text-slate-900 dark:text-white">
                  {userCircles.length}
                </span>{' '}
                <span className="text-slate-500 dark:text-slate-400">Circles</span>
              </div>
              <div>
                <span className="tabular-nums font-display font-bold text-slate-900 dark:text-white">
                  {userEvents.length}
                </span>{' '}
                <span className="text-slate-500 dark:text-slate-400">Events</span>
              </div>
              <div>
                <span className="tabular-nums font-display font-bold text-slate-900 dark:text-white">
                  {authoredPosts.length}
                </span>{' '}
                <span className="text-slate-500 dark:text-slate-400">Posts</span>
              </div>
              <div>
                <span className="tabular-nums font-display font-bold text-slate-900 dark:text-white">
                  {profileUser.followers.length}
                </span>{' '}
                <span className="text-slate-500 dark:text-slate-400">Followers</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Edit Profile Form */}
      {isEditing && isOwnProfile && (
        <section
          aria-label="Edit profile"
          className="mt-5 rounded-2xl border border-indigo-200 bg-white p-5 dark:border-indigo-900/70 dark:bg-slate-900 sm:p-6"
        >
          <div className="flex items-center justify-between gap-4">
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              Edit Profile
            </h2>
            <button
              type="button"
              onClick={() => setIsEditing(false)}
              aria-label="Close edit profile"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <form onSubmit={handleSaveProfile} className="mt-4 space-y-4">
            <div>
              <span className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                Profile Photo
              </span>
              <div className="mt-2 flex flex-wrap items-center gap-3">
                <Avatar src={editAvatarUrl} name={editName || 'Profile'} size="lg" />
                <input
                  ref={avatarFileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarUpload}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => avatarFileInputRef.current?.click()}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 hover:border-indigo-300 hover:text-indigo-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                >
                  <Upload className="h-3.5 w-3.5" />
                  <span>Upload Photo</span>
                </button>
                {editAvatarUrl && (
                  <button
                    type="button"
                    onClick={() => setEditAvatarUrl('')}
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Use Initials</span>
                  </button>
                )}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="edit-name"
                  className="block text-sm font-medium text-slate-700 dark:text-slate-300"
                >
                  Display Name
                </label>
                <input
                  id="edit-name"
                  type="text"
                  required
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="mt-1.5 min-h-[42px] w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                />
              </div>

              <div>
                <label
                  htmlFor="edit-location"
                  className="block text-sm font-medium text-slate-700 dark:text-slate-300"
                >
                  Location
                </label>
                <input
                  id="edit-location"
                  type="text"
                  value={editLocation}
                  onChange={(e) => setEditLocation(e.target.value)}
                  className="mt-1.5 min-h-[42px] w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="edit-bio"
                className="block text-sm font-medium text-slate-700 dark:text-slate-300"
              >
                Bio
              </label>
              <textarea
                id="edit-bio"
                rows={3}
                value={editBio}
                onChange={(e) => setEditBio(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
            </div>

            <div className="flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="min-h-[40px] rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={!editName.trim() || saving}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500 disabled:opacity-50"
              >
                <Check className="h-4 w-4" />
                <span>{saving ? 'Saving...' : 'Save Profile'}</span>
              </button>
            </div>
          </form>
        </section>
      )}

      {/* Profile Content Tabs */}
      <div className="mt-6 grid grid-cols-3 gap-1 rounded-xl border border-slate-200 bg-white p-1.5 dark:border-slate-800 dark:bg-slate-900">
        <button
          type="button"
          onClick={() => setActiveTab('circles')}
          className={`min-h-[40px] rounded-lg px-3 py-2 text-sm font-semibold transition-colors whitespace-nowrap ${
            activeTab === 'circles'
              ? 'bg-indigo-600 text-white'
              : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white'
          }`}
        >
          Circles &amp; Events
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('posts')}
          className={`min-h-[40px] rounded-lg px-3 py-2 text-sm font-semibold transition-colors whitespace-nowrap ${
            activeTab === 'posts'
              ? 'bg-indigo-600 text-white'
              : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white'
          }`}
        >
          Posts ({authoredPosts.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('liked')}
          className={`min-h-[40px] rounded-lg px-3 py-2 text-sm font-semibold transition-colors whitespace-nowrap ${
            activeTab === 'liked'
              ? 'bg-indigo-600 text-white'
              : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white'
          }`}
        >
          Liked ({likedPosts.length})
        </button>
      </div>

      {/* Tab Content */}
      {activeTab === 'circles' ? (
        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
              Circles ({userCircles.length})
            </h2>
            {userCircles.length > 0 ? (
              <div className="mt-3 space-y-2.5">
                {userCircles.map((circle) => (
                  <button
                    key={circle.id}
                    type="button"
                    onClick={() => openCircleDetails(circle.id)}
                    className="flex w-full items-center gap-3 rounded-xl border border-slate-100 bg-slate-50 p-3 text-left transition-colors hover:border-indigo-200 hover:bg-indigo-50/40 dark:border-slate-800 dark:bg-slate-950/60 dark:hover:border-indigo-700"
                  >
                    <CircleIcon
                      icon={circle.icon}
                      category={circle.category}
                      size="sm"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                        {circle.name}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {circle.category}
                        {circle.members.includes(profileUser.id) ? ' · Member' : ''}
                        {circle.followers.includes(profileUser.id) ? ' · Following' : ''}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            ) : (
              <div className="mt-3">
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  No circles joined or followed yet.
                </p>
                {isOwnProfile && (
                  <button
                    type="button"
                    onClick={() => navigateTo('circles')}
                    className="mt-3 inline-flex min-h-[38px] items-center rounded-xl bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-indigo-500"
                  >
                    Explore Circles
                  </button>
                )}
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
              Registered Events ({userEvents.length})
            </h2>
            {userEvents.length > 0 ? (
              <div className="mt-3 space-y-2.5">
                {userEvents.map((ev) => (
                  <button
                    key={ev.id}
                    type="button"
                    onClick={() => navigateTo('events')}
                    className="block w-full rounded-xl border border-slate-100 bg-slate-50 p-3 text-left transition-colors hover:border-indigo-200 hover:bg-indigo-50/40 dark:border-slate-800 dark:bg-slate-950/60 dark:hover:border-indigo-700"
                  >
                    <p className="text-sm font-semibold text-slate-900 dark:text-white">
                      {ev.title}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                      {formatEventDate(ev.startsAt)} · {ev.location}
                    </p>
                  </button>
                ))}
              </div>
            ) : (
              <div className="mt-3">
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  No event registrations yet.
                </p>
                {isOwnProfile && (
                  <button
                    type="button"
                    onClick={() => navigateTo('events')}
                    className="mt-3 inline-flex min-h-[38px] items-center rounded-xl bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-indigo-500"
                  >
                    Browse Events
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="mt-4 space-y-4">
          {(activeTab === 'posts' ? authoredPosts : likedPosts).length > 0 ? (
            (activeTab === 'posts' ? authoredPosts : likedPosts).map((post) => (
              <PostCard key={post.id} post={post} />
            ))
          ) : (
            <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center dark:border-slate-800 dark:bg-slate-900">
              <p className="font-display text-base font-semibold text-slate-900 dark:text-white">
                {activeTab === 'posts' ? 'No posts shared yet' : 'No liked posts yet'}
              </p>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                {activeTab === 'posts'
                  ? isOwnProfile
                    ? 'Share your first update from the Community Feed.'
                    : `${profileUser.name} hasn’t published a post yet.`
                  : 'Posts liked by this profile will show up here.'}
              </p>
              {isOwnProfile && activeTab === 'posts' && (
                <button
                  type="button"
                  onClick={() => navigateTo('feed')}
                  className="mt-4 inline-flex min-h-[40px] items-center rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500"
                >
                  Go to Feed
                </button>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
