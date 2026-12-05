import {
  Check,
  Heart,
  Image as ImageIcon,
  MessageSquare,
  Pencil,
  Send,
  Share2,
  Trash2,
  X,
} from 'lucide-react';
import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import type { Post } from '../types';
import { formatPostTimestamp } from '../utils/dateTime';
import { Avatar } from './Avatar';
import { ConfirmModal } from './ConfirmModal';

interface PostCardProps {
  post: Post;
}

export function PostCard({ post }: PostCardProps) {
  const {
    currentUser,
    now,
    getUserById,
    openUserProfile,
    toggleLike,
    addComment,
    sharePost,
    updatePost,
    deletePost,
    showToast,
  } = useApp();

  const [showComments, setShowComments] = useState(post.comments.length > 0);
  const [commentText, setCommentText] = useState('');
  const [submittingComment, setSubmittingComment] = useState(false);

  const [isEditing, setIsEditing] = useState(false);
  const [editContent, setEditContent] = useState(post.content);
  const [savingEdit, setSavingEdit] = useState(false);

  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);

  const author = getUserById(post.authorId);
  const isOwnPost = currentUser?.id === post.authorId;
  const isLiked = currentUser ? post.likes.includes(currentUser.id) : false;

  const handleSaveEdit = async () => {
    if (!editContent.trim() || savingEdit) {
      return;
    }
    setSavingEdit(true);
    try {
      await updatePost(post.id, editContent);
      setIsEditing(false);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to save edit.', 'error');
    } finally {
      setSavingEdit(false);
    }
  };

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim() || submittingComment) {
      return;
    }
    setSubmittingComment(true);
    try {
      await addComment(post.id, commentText);
      setCommentText('');
      setShowComments(true);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to add comment.', 'error');
    } finally {
      setSubmittingComment(false);
    }
  };

  return (
    <>
      <article className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 sm:p-5">
        {/* Post Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => openUserProfile(post.authorId)}
              className="shrink-0 rounded-full focus-visible:ring-2 focus-visible:ring-indigo-500"
            >
              <Avatar
                src={author?.avatarUrl}
                name={author?.name || 'Community Member'}
                size="md"
              />
            </button>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-x-2">
                <button
                  type="button"
                  onClick={() => openUserProfile(post.authorId)}
                  className="truncate font-display text-sm font-semibold text-slate-900 hover:text-indigo-600 dark:text-white dark:hover:text-indigo-400"
                >
                  {author?.name || 'Member'}
                </button>
                <button
                  type="button"
                  onClick={() => openUserProfile(post.authorId)}
                  className="truncate text-xs text-slate-500 hover:text-indigo-600 dark:text-slate-400 dark:hover:text-indigo-400"
                >
                  @{author?.username || 'member'}
                </button>
              </div>
              <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                <span className="tabular-nums">
                  {formatPostTimestamp(post.createdAt, now)}
                </span>
                <span aria-hidden="true">·</span>
                <span>{post.topic}</span>
                {post.updatedAt && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>Edited</span>
                  </>
                )}
              </div>
            </div>
          </div>

          {isOwnPost && !isEditing && (
            <div className="flex shrink-0 items-center gap-1">
              <button
                type="button"
                onClick={() => {
                  setEditContent(post.content);
                  setIsEditing(true);
                }}
                aria-label="Edit post"
                title="Edit post"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-indigo-50 hover:text-indigo-600 dark:text-slate-400 dark:hover:bg-indigo-950/60 dark:hover:text-indigo-400"
              >
                <Pencil className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setConfirmDeleteOpen(true)}
                aria-label="Delete post"
                title="Delete post"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-red-50 hover:text-red-600 dark:text-slate-400 dark:hover:bg-red-950/60 dark:hover:text-red-400"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>

        {/* Post Body or Inline Edit */}
        <div className="mt-3">
          {isEditing ? (
            <div className="space-y-3">
              <textarea
                rows={3}
                value={editContent}
                onChange={(e) => setEditContent(e.target.value)}
                className="w-full rounded-xl border border-indigo-300 bg-white px-3.5 py-2.5 text-sm leading-relaxed text-slate-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none dark:border-indigo-700 dark:bg-slate-950 dark:text-slate-100"
              />
              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                >
                  <X className="h-3.5 w-3.5" />
                  <span>Cancel</span>
                </button>
                <button
                  type="button"
                  disabled={!editContent.trim() || savingEdit}
                  onClick={() => void handleSaveEdit()}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-indigo-500 disabled:opacity-50"
                >
                  <Check className="h-3.5 w-3.5" />
                  <span>{savingEdit ? 'Saving...' : 'Save Changes'}</span>
                </button>
              </div>
            </div>
          ) : (
            <p className="whitespace-pre-wrap text-[15px] leading-relaxed text-slate-800 dark:text-slate-200">
              {post.content}
            </p>
          )}
        </div>

        {/* Optional Post Media */}
        {post.imageUrl && (
          <div className="mt-3.5 overflow-hidden rounded-xl border border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-950">
            {!imgFailed ? (
              <img
                src={post.imageUrl}
                alt={`Shared by ${author?.name || 'member'}`}
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                className="max-h-96 w-full object-cover"
              />
            ) : (
              <div className="flex h-44 flex-col items-center justify-center gap-2 bg-gradient-to-br from-indigo-50 to-slate-100 text-slate-500 dark:from-indigo-950/50 dark:to-slate-900 dark:text-slate-400">
                <ImageIcon className="h-6 w-6 text-indigo-500" />
                <span className="text-xs font-medium">Community photo attachment</span>
              </div>
            )}
          </div>
        )}

        {/* Action Bar */}
        <div className="mt-4 flex items-center gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
          <button
            type="button"
            onClick={() => void toggleLike(post.id)}
            aria-pressed={isLiked}
            className={`inline-flex min-h-[40px] items-center gap-2 rounded-xl px-3 py-1.5 text-sm font-medium transition-colors ${
              isLiked
                ? 'bg-rose-50 text-rose-600 dark:bg-rose-950/60 dark:text-rose-400'
                : 'text-slate-600 hover:bg-slate-50 hover:text-rose-600 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-rose-400'
            }`}
          >
            <Heart
              className={`h-4 w-4 ${isLiked ? 'fill-rose-600 text-rose-600 dark:fill-rose-400 dark:text-rose-400' : ''}`}
            />
            <span className="tabular-nums">{post.likes.length}</span>
            <span className="hidden sm:inline">{isLiked ? 'Liked' : 'Like'}</span>
          </button>

          <button
            type="button"
            onClick={() => setShowComments((prev) => !prev)}
            className={`inline-flex min-h-[40px] items-center gap-2 rounded-xl px-3 py-1.5 text-sm font-medium transition-colors ${
              showComments
                ? 'bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400'
                : 'text-slate-600 hover:bg-slate-50 hover:text-indigo-600 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-indigo-400'
            }`}
          >
            <MessageSquare className="h-4 w-4" />
            <span className="tabular-nums">{post.comments.length}</span>
            <span className="hidden sm:inline">Comments</span>
          </button>

          <button
            type="button"
            onClick={() => void sharePost(post)}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-xl px-3 py-1.5 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-50 hover:text-indigo-600 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-indigo-400"
          >
            <Share2 className="h-4 w-4" />
            <span className="tabular-nums">{post.sharesCount}</span>
            <span className="hidden sm:inline">Share</span>
          </button>
        </div>

        {/* Comments Section */}
        {showComments && (
          <div className="mt-3 space-y-3 border-t border-slate-100 pt-3 dark:border-slate-800">
            {post.comments.length > 0 ? (
              <div className="space-y-2.5">
                {post.comments.map((comment) => {
                  const commenter = getUserById(comment.authorId);
                  return (
                    <div
                      key={comment.id}
                      className="flex items-start gap-2.5 rounded-xl bg-slate-50 px-3 py-2.5 dark:bg-slate-950/60"
                    >
                      <button
                        type="button"
                        onClick={() => openUserProfile(comment.authorId)}
                        className="shrink-0"
                      >
                        <Avatar
                          src={commenter?.avatarUrl}
                          name={commenter?.name || 'Member'}
                          size="xs"
                        />
                      </button>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-x-2 text-xs">
                          <button
                            type="button"
                            onClick={() => openUserProfile(comment.authorId)}
                            className="font-semibold text-slate-900 hover:text-indigo-600 dark:text-white dark:hover:text-indigo-400"
                          >
                            {commenter?.name || 'Member'}
                          </button>
                          <span className="tabular-nums text-slate-400">
                            {formatPostTimestamp(comment.createdAt, now)}
                          </span>
                        </div>
                        <p className="mt-0.5 text-sm leading-snug text-slate-700 dark:text-slate-300">
                          {comment.content}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-xs text-slate-400">
                No comments yet. Start the discussion below.
              </p>
            )}

            <form onSubmit={handleAddComment} className="flex items-center gap-2">
              <Avatar
                src={currentUser?.avatarUrl}
                name={currentUser?.name || 'You'}
                size="xs"
              />
              <input
                type="text"
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder="Write a reply..."
                className="min-h-[40px] flex-1 rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
              <button
                type="submit"
                disabled={!commentText.trim() || submittingComment}
                aria-label="Send comment"
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-white transition-colors hover:bg-indigo-500 disabled:opacity-50"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </div>
        )}
      </article>

      <ConfirmModal
        open={confirmDeleteOpen}
        title="Delete post?"
        description="This will permanently remove your post and its comments from Speak Up Circle."
        confirmLabel="Delete Post"
        tone="danger"
        onCancel={() => setConfirmDeleteOpen(false)}
        onConfirm={() => {
          setConfirmDeleteOpen(false);
          void deletePost(post.id);
        }}
      />
    </>
  );
}
