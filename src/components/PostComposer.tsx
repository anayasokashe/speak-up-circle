import { ImagePlus, Send, X } from 'lucide-react';
import React, { useRef, useState } from 'react';
import { useApp } from '../context/AppContext';
import type { PostTopic } from '../types';
import { Avatar } from './Avatar';

const TOPICS: Exclude<PostTopic, 'All'>[] = [
  'Community',
  'Ideas',
  'Questions',
  'Updates',
];

export function PostComposer() {
  const { currentUser, createPost, showToast } = useApp();
  const [content, setContent] = useState('');
  const [topic, setTopic] = useState<Exclude<PostTopic, 'All'>>('Community');
  const [imageUrl, setImageUrl] = useState<string | undefined>(undefined);
  const [submitting, setSubmitting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  if (!currentUser) {
    return null;
  }

  const handleImagePick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) {
      return;
    }
    if (!file.type.startsWith('image/')) {
      showToast('Please select an image file.', 'error');
      return;
    }
    if (file.size > 3 * 1024 * 1024) {
      showToast('Image must be smaller than 3 MB.', 'error');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setImageUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim() || submitting) {
      return;
    }
    setSubmitting(true);
    try {
      await createPost({ content, topic, imageUrl });
      setContent('');
      setImageUrl(undefined);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Unable to publish post.',
        'error'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      aria-label="Create a post"
      className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 sm:p-5"
    >
      <form onSubmit={handleSubmit}>
        <div className="flex items-start gap-3">
          <Avatar src={currentUser.avatarUrl} name={currentUser.name} size="md" />
          <div className="min-w-0 flex-1">
            <textarea
              rows={3}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder={`Speak up, ${currentUser.name.split(' ')[0]} — share a thought, question, or update...`}
              className="w-full resize-none rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm leading-relaxed text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:bg-slate-950"
            />

            {imageUrl && (
              <div className="relative mt-3 overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800">
                <img
                  src={imageUrl}
                  alt="Post attachment preview"
                  referrerPolicy="no-referrer"
                  className="max-h-64 w-full object-cover"
                />
                <button
                  type="button"
                  onClick={() => {
                    setImageUrl(undefined);
                    if (fileInputRef.current) {
                      fileInputRef.current.value = '';
                    }
                  }}
                  aria-label="Remove image"
                  className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-slate-900/70 text-white transition-colors hover:bg-slate-900"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            )}

            <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-800">
                  {TOPICS.map((item) => (
                    <button
                      key={item}
                      type="button"
                      onClick={() => setTopic(item)}
                      className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                        topic === item
                          ? 'bg-white text-indigo-700 shadow-xs dark:bg-slate-900 dark:text-indigo-400'
                          : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                      }`}
                    >
                      {item}
                    </button>
                  ))}
                </div>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleImagePick}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-indigo-300 hover:text-indigo-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-indigo-600 whitespace-nowrap shrink-0"
                >
                  <ImagePlus className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                  <span>Photo</span>
                </button>
              </div>

              <button
                type="submit"
                disabled={!content.trim() || submitting}
                className="inline-flex min-h-[40px] items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap shrink-0"
              >
                <Send className="h-4 w-4" />
                <span>{submitting ? 'Posting...' : 'Publish Post'}</span>
              </button>
            </div>
          </div>
        </div>
      </form>
    </section>
  );
}
