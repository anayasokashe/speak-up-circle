import {
  ArrowLeft,
  Check,
  CheckCheck,
  Clock,
  MessageSquare,
  Search,
  Send,
  Users,
} from 'lucide-react';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useApp } from '../context/AppContext';
import type { ChatMessage } from '../types';
import {
  formatConversationListTime,
  formatDateSeparator,
  formatMessageTime,
  getLocalDateKey,
  getLocalTimeZoneLabel,
} from '../utils/dateTime';
import { Avatar } from './Avatar';

interface DateGroup {
  dateKey: string;
  label: string;
  items: ChatMessage[];
}

export function ChatPage() {
  const {
    currentUser,
    users,
    messages,
    now,
    activeChatPartnerId,
    openChatWithUser,
    openUserProfile,
    sendMessage,
    markConversationRead,
    showToast,
  } = useApp();

  const [selectedPartnerId, setSelectedPartnerId] = useState<string | null>(
    activeChatPartnerId
  );
  const [searchTerm, setSearchTerm] = useState('');
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);

  const threadEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (activeChatPartnerId) {
      setSelectedPartnerId(activeChatPartnerId);
    }
  }, [activeChatPartnerId]);

  const otherUsers = useMemo(() => {
    if (!currentUser) {
      return [];
    }
    return users.filter((u) => u.id !== currentUser.id);
  }, [currentUser, users]);

  const conversations = useMemo(() => {
    if (!currentUser) {
      return [];
    }

    const q = searchTerm.trim().toLowerCase();

    return otherUsers
      .map((partner) => {
        const thread = messages
          .filter(
            (m) =>
              (m.senderId === currentUser.id && m.receiverId === partner.id) ||
              (m.senderId === partner.id && m.receiverId === currentUser.id)
          )
          .sort(
            (a, b) =>
              new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
          );

        const lastMessage = thread[thread.length - 1] || null;
        const unreadCount = thread.filter(
          (m) => m.senderId === partner.id && m.receiverId === currentUser.id && !m.read
        ).length;

        return {
          partner,
          lastMessage,
          unreadCount,
        };
      })
      .filter(({ partner }) => {
        if (!q) {
          return true;
        }
        return (
          partner.name.toLowerCase().includes(q) ||
          partner.username.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        const timeA = a.lastMessage
          ? new Date(a.lastMessage.createdAt).getTime()
          : 0;
        const timeB = b.lastMessage
          ? new Date(b.lastMessage.createdAt).getTime()
          : 0;
        if (timeB !== timeA) {
          return timeB - timeA;
        }
        return a.partner.name.localeCompare(b.partner.name);
      });
  }, [currentUser, messages, otherUsers, searchTerm]);

  useEffect(() => {
    if (!selectedPartnerId && conversations.length > 0 && window.innerWidth >= 768) {
      setSelectedPartnerId(conversations[0].partner.id);
    }
  }, [conversations, selectedPartnerId]);

  const activePartner = useMemo(
    () => otherUsers.find((u) => u.id === selectedPartnerId) || null,
    [otherUsers, selectedPartnerId]
  );

  const dateGroups: DateGroup[] = useMemo(() => {
    if (!currentUser || !activePartner) {
      return [];
    }

    const thread = messages
      .filter(
        (m) =>
          (m.senderId === currentUser.id && m.receiverId === activePartner.id) ||
          (m.senderId === activePartner.id && m.receiverId === currentUser.id)
      )
      .sort(
        (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
      );

    const groups: DateGroup[] = [];
    for (const msg of thread) {
      const dateKey = getLocalDateKey(msg.createdAt);
      const lastGroup = groups[groups.length - 1];
      if (lastGroup && lastGroup.dateKey === dateKey) {
        lastGroup.items.push(msg);
      } else {
        groups.push({
          dateKey,
          label: formatDateSeparator(msg.createdAt, now),
          items: [msg],
        });
      }
    }
    return groups;
  }, [activePartner, currentUser, messages, now]);

  useEffect(() => {
    if (!currentUser || !activePartner) {
      return;
    }
    const hasUnread = messages.some(
      (m) =>
        m.senderId === activePartner.id &&
        m.receiverId === currentUser.id &&
        !m.read
    );
    if (hasUnread) {
      void markConversationRead(activePartner.id);
    }
  }, [activePartner, currentUser, markConversationRead, messages]);

  useEffect(() => {
    threadEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [selectedPartnerId, dateGroups.length, messages.length]);

  const handleSelectPartner = (partnerId: string) => {
    setSelectedPartnerId(partnerId);
    openChatWithUser(partnerId);
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activePartner || !draft.trim() || sending) {
      return;
    }
    setSending(true);
    try {
      await sendMessage(activePartner.id, draft);
      setDraft('');
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Unable to send message.',
        'error'
      );
    } finally {
      setSending(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      void handleSend(e);
    }
  };

  const localTz = getLocalTimeZoneLabel();

  return (
    <div className="mx-auto max-w-6xl px-0 py-0 sm:px-6 sm:py-6 lg:px-8">
      <div className="flex h-[calc(100vh-112px)] overflow-hidden border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 sm:h-[calc(100vh-48px)] sm:rounded-2xl sm:border md:h-[calc(100vh-48px)]">
        {/* Conversation List Pane */}
        <section
          aria-label="Conversations"
          className={`w-full flex-col border-r border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 md:flex md:w-80 md:shrink-0 lg:w-96 ${
            selectedPartnerId ? 'hidden md:flex' : 'flex'
          }`}
        >
          <div className="border-b border-slate-200 p-4 dark:border-slate-800">
            <div className="flex items-center justify-between gap-2">
              <h1 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                Messages
              </h1>
              <span className="inline-flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
                <Clock className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
                <span className="truncate max-w-[140px]">{localTz}</span>
              </span>
            </div>

            <div className="relative mt-3">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search members..."
                className="min-h-[40px] w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
            {otherUsers.length === 0 ? (
              <div className="flex h-full flex-col items-center justify-center p-8 text-center">
                <Users className="h-8 w-8 text-indigo-600 dark:text-indigo-400" />
                <p className="mt-3 font-display text-sm font-semibold text-slate-900 dark:text-white">
                  No members yet
                </p>
                <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                  Chat conversations become available once additional members sign up.
                </p>
              </div>
            ) : conversations.length > 0 ? (
              conversations.map(({ partner, lastMessage, unreadCount }) => {
                const isSelected = selectedPartnerId === partner.id;
                return (
                  <button
                    key={partner.id}
                    type="button"
                    onClick={() => handleSelectPartner(partner.id)}
                    className={`flex w-full items-center gap-3 px-4 py-3.5 text-left transition-colors ${
                      isSelected
                        ? 'bg-indigo-50/80 dark:bg-indigo-950/60'
                        : 'hover:bg-slate-50 dark:hover:bg-slate-800/60'
                    }`}
                  >
                    <Avatar src={partner.avatarUrl} name={partner.name} size="md" />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-baseline justify-between gap-2">
                        <p className="truncate font-display text-sm font-semibold text-slate-900 dark:text-white">
                          {partner.name}
                        </p>
                        {lastMessage && (
                          <span className="tabular-nums shrink-0 text-xs text-slate-400">
                            {formatConversationListTime(lastMessage.createdAt, now)}
                          </span>
                        )}
                      </div>
                      <div className="mt-0.5 flex items-center justify-between gap-2">
                        <p
                          className={`truncate text-xs ${
                            unreadCount > 0
                              ? 'font-semibold text-slate-900 dark:text-white'
                              : 'text-slate-500 dark:text-slate-400'
                          }`}
                        >
                          {lastMessage
                            ? `${lastMessage.senderId === currentUser?.id ? 'You: ' : ''}${lastMessage.content}`
                            : `Start a conversation with @${partner.username}`}
                        </p>
                        {unreadCount > 0 && (
                          <span className="tabular-nums shrink-0 rounded-full bg-indigo-600 px-2 py-0.5 text-[11px] font-semibold text-white">
                            {unreadCount}
                          </span>
                        )}
                      </div>
                    </div>
                  </button>
                );
              })
            ) : (
              <div className="p-8 text-center text-sm text-slate-500 dark:text-slate-400">
                No members match “{searchTerm}”.
              </div>
            )}
          </div>
        </section>

        {/* Active Chat Thread Pane */}
        <section
          aria-label="Active chat"
          className={`flex-1 flex-col bg-white dark:bg-slate-900 ${
            selectedPartnerId ? 'flex' : 'hidden md:flex'
          }`}
        >
          {activePartner ? (
            <>
              <div className="flex items-center justify-between gap-3 border-b border-slate-200 px-4 py-3 dark:border-slate-800 sm:px-5">
                <div className="flex min-w-0 items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setSelectedPartnerId(null)}
                    aria-label="Back to conversations"
                    className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800 md:hidden"
                  >
                    <ArrowLeft className="h-5 w-5" />
                  </button>

                  <button
                    type="button"
                    onClick={() => openUserProfile(activePartner.id)}
                    className="flex min-w-0 items-center gap-3 text-left"
                  >
                    <Avatar
                      src={activePartner.avatarUrl}
                      name={activePartner.name}
                      size="md"
                    />
                    <div className="min-w-0">
                      <p className="truncate font-display text-sm font-semibold text-slate-900 hover:text-indigo-600 dark:text-white dark:hover:text-indigo-400">
                        {activePartner.name}
                      </p>
                      <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                        @{activePartner.username}
                        {activePartner.location ? ` · ${activePartner.location}` : ''}
                      </p>
                    </div>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => openUserProfile(activePartner.id)}
                  className="min-h-[38px] rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-indigo-300 hover:text-indigo-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 whitespace-nowrap shrink-0"
                >
                  View Profile
                </button>
              </div>

              <div className="flex-1 overflow-y-auto bg-slate-50/70 px-4 py-5 dark:bg-slate-950/70 sm:px-6">
                {dateGroups.length > 0 ? (
                  <div className="space-y-6">
                    {dateGroups.map((group) => (
                      <div key={group.dateKey} className="space-y-3">
                        <div className="flex items-center justify-center">
                          <span className="rounded-full border border-slate-200 bg-white px-3.5 py-1 text-xs font-medium text-slate-600 shadow-2xs dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
                            {group.label}
                          </span>
                        </div>

                        <div className="space-y-2.5">
                          {group.items.map((msg) => {
                            const isMine = msg.senderId === currentUser?.id;
                            return (
                              <div
                                key={msg.id}
                                className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}
                              >
                                <div
                                  className={`max-w-[82%] rounded-2xl px-4 py-2.5 sm:max-w-[70%] ${
                                    isMine
                                      ? 'rounded-br-md bg-indigo-600 text-white'
                                      : 'rounded-bl-md border border-slate-200 bg-white text-slate-900 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100'
                                  }`}
                                >
                                  <p className="whitespace-pre-wrap break-words text-sm leading-relaxed">
                                    {msg.content}
                                  </p>
                                  <div
                                    className={`mt-1 flex items-center justify-end gap-1.5 text-[11px] tabular-nums ${
                                      isMine
                                        ? 'text-indigo-100'
                                        : 'text-slate-400 dark:text-slate-500'
                                    }`}
                                  >
                                    <span>{formatMessageTime(msg.createdAt)}</span>
                                    {isMine &&
                                      (msg.read ? (
                                        <CheckCheck
                                          aria-label="Read"
                                          className="h-3.5 w-3.5"
                                        />
                                      ) : (
                                        <Check
                                          aria-label="Sent"
                                          className="h-3.5 w-3.5"
                                        />
                                      ))}
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                    <div ref={threadEndRef} />
                  </div>
                ) : (
                  <div className="flex h-full flex-col items-center justify-center text-center">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/70 dark:text-indigo-400">
                      <MessageSquare className="h-6 w-6" />
                    </div>
                    <h2 className="mt-3 font-display text-base font-semibold text-slate-900 dark:text-white">
                      Say hello to {activePartner.name}
                    </h2>
                    <p className="mt-1 max-w-xs text-sm text-slate-500 dark:text-slate-400">
                      Messages show your device’s exact local date and time automatically.
                    </p>
                  </div>
                )}
              </div>

              <form
                onSubmit={handleSend}
                className="border-t border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-900 sm:p-4"
              >
                <div className="flex items-end gap-2.5">
                  <textarea
                    rows={1}
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder={`Message ${activePartner.name}...`}
                    className="max-h-32 min-h-[44px] flex-1 resize-none rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                  />
                  <button
                    type="submit"
                    disabled={!draft.trim() || sending}
                    aria-label="Send message"
                    className="inline-flex h-[44px] shrink-0 items-center gap-2 rounded-xl bg-indigo-600 px-4 text-sm font-semibold text-white transition-colors hover:bg-indigo-500 disabled:opacity-50"
                  >
                    <Send className="h-4 w-4" />
                    <span className="hidden sm:inline">Send</span>
                  </button>
                </div>
              </form>
            </>
          ) : (
            <div className="flex h-full flex-col items-center justify-center p-8 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/70 dark:text-indigo-400">
                <MessageSquare className="h-7 w-7" />
              </div>
              <h2 className="mt-4 font-display text-lg font-semibold text-slate-900 dark:text-white">
                {otherUsers.length === 0
                  ? 'No members yet'
                  : 'Select a conversation'}
              </h2>
              <p className="mt-1 max-w-sm text-sm text-slate-500 dark:text-slate-400">
                {otherUsers.length === 0
                  ? 'Real-time direct messages will appear here once more people register accounts.'
                  : 'Pick a registered member from the left to chat in real time.'}
              </p>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
