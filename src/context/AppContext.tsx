import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { authService } from '../services/authService';
import { chatService } from '../services/chatService';
import { circleService } from '../services/circleService';
import { notificationService } from '../services/notificationService';
import { postService } from '../services/postService';
import { subscribeToSyncEvents } from '../services/storageEngine';
import { userService } from '../services/userService';
import type {
  ChatMessage,
  Circle,
  CircleAnnouncement,
  CircleEvent,
  CreateAnnouncementPayload,
  CreatePostPayload,
  LoginPayload,
  NotificationItem,
  PageRoute,
  Post,
  RegisterPayload,
  UpdateProfilePayload,
  User,
} from '../types';

export interface ToastNotice {
  id: string;
  message: string;
  tone: 'info' | 'success' | 'error';
}

interface AppContextValue {
  currentUser: User | null;
  isInitializing: boolean;
  users: User[];
  posts: Post[];
  messages: ChatMessage[];
  notifications: NotificationItem[];
  circles: Circle[];
  events: CircleEvent[];
  announcements: CircleAnnouncement[];
  unreadNotificationsCount: number;
  unreadMessagesCount: number;
  now: Date;
  activePage: PageRoute;
  viewedProfileId: string | null;
  activeChatPartnerId: string | null;
  selectedCircleId: string | null;
  theme: 'dark' | 'light';
  toggleTheme: () => void;
  toast: ToastNotice | null;
  clearToast: () => void;
  showToast: (message: string, tone?: ToastNotice['tone']) => void;
  navigateTo: (page: PageRoute) => void;
  openUserProfile: (userId: string) => void;
  openChatWithUser: (userId: string) => void;
  openCircleDetails: (circleId: string | null) => void;
  login: (payload: LoginPayload) => Promise<void>;
  register: (payload: RegisterPayload) => Promise<void>;
  logout: () => Promise<void>;
  refreshAllData: () => Promise<void>;
  createPost: (payload: CreatePostPayload) => Promise<void>;
  updatePost: (postId: string, content: string) => Promise<void>;
  deletePost: (postId: string) => Promise<void>;
  toggleLike: (postId: string) => Promise<void>;
  addComment: (postId: string, content: string) => Promise<void>;
  sharePost: (post: Post) => Promise<void>;
  toggleFollow: (targetUserId: string) => Promise<void>;
  updateProfile: (payload: UpdateProfilePayload) => Promise<void>;
  sendMessage: (receiverId: string, content: string) => Promise<void>;
  markConversationRead: (partnerId: string) => Promise<void>;
  markNotificationRead: (notificationId: string) => Promise<void>;
  markAllNotificationsRead: () => Promise<void>;
  toggleJoinCircle: (circleId: string) => Promise<void>;
  toggleFollowCircle: (circleId: string) => Promise<void>;
  toggleEventRegistration: (eventId: string) => Promise<void>;
  createAnnouncement: (payload: CreateAnnouncementPayload) => Promise<void>;
  getUserById: (userId: string) => User | undefined;
  getCircleById: (circleId: string) => Circle | undefined;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isInitializing, setIsInitializing] = useState(true);
  const [users, setUsers] = useState<User[]>([]);
  const [posts, setPosts] = useState<Post[]>([]);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [circles, setCircles] = useState<Circle[]>([]);
  const [events, setEvents] = useState<CircleEvent[]>([]);
  const [announcements, setAnnouncements] = useState<CircleAnnouncement[]>([]);
  const [now, setNow] = useState<Date>(() => new Date());

  const [activePage, setActivePage] = useState<PageRoute>('circles');
  const [viewedProfileId, setViewedProfileId] = useState<string | null>(null);
  const [activeChatPartnerId, setActiveChatPartnerId] = useState<string | null>(null);
  const [selectedCircleId, setSelectedCircleId] = useState<string | null>(null);
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    try {
      return localStorage.getItem('speakup_circle_theme_v1') === 'light'
        ? 'light'
        : 'dark';
    } catch {
      return 'dark';
    }
  });
  const [toast, setToast] = useState<ToastNotice | null>(null);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem('speakup_circle_theme_v1', theme);
    } catch {
      // Ignore storage errors
    }
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const showToast = useCallback(
    (message: string, tone: ToastNotice['tone'] = 'info') => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToast({ id, message, tone });
    },
    []
  );

  const clearToast = useCallback(() => {
    setToast(null);
  }, []);

  useEffect(() => {
    if (!toast) {
      return;
    }
    const timer = window.setTimeout(() => {
      setToast(null);
    }, 3200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  // Keep current local time fresh for Today / Yesterday labels and event comparisons
  useEffect(() => {
    const interval = window.setInterval(() => {
      setNow(new Date());
    }, 20000);
    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        setNow(new Date());
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      window.clearInterval(interval);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, []);

  const loadDataForUser = useCallback(async (userId: string | null) => {
    const [
      usersRes,
      postsRes,
      circlesRes,
      eventsRes,
      announcementsRes,
    ] = await Promise.allSettled([
      userService.getAllUsers(),
      postService.getPosts(),
      circleService.getCircles(),
      circleService.getEvents(),
      circleService.getAnnouncements(),
    ]);

    const loadedUsers = usersRes.status === 'fulfilled' ? usersRes.value : [];
    if (usersRes.status === 'fulfilled') setUsers(loadedUsers);
    if (postsRes.status === 'fulfilled') setPosts(postsRes.value);
    if (circlesRes.status === 'fulfilled') setCircles(circlesRes.value);
    if (eventsRes.status === 'fulfilled') setEvents(eventsRes.value);
    if (announcementsRes.status === 'fulfilled') setAnnouncements(announcementsRes.value);

    if (userId) {
      const refreshedMe = loadedUsers.find((u) => u.id === userId) || null;
      if (refreshedMe) {
        setCurrentUser((prev) =>
          prev && prev.id === refreshedMe.id
            ? { ...refreshedMe, email: prev.email || refreshedMe.email }
            : refreshedMe
        );
      }
      const [messagesRes, notificationsRes] = await Promise.allSettled([
        chatService.getAllMessagesForUser(userId),
        notificationService.getNotifications(userId),
      ]);
      if (messagesRes.status === 'fulfilled') setMessages(messagesRes.value);
      if (notificationsRes.status === 'fulfilled') setNotifications(notificationsRes.value);
    } else {
      setMessages([]);
      setNotifications([]);
    }
  }, []);

  const refreshAllData = useCallback(async () => {
    setNow(new Date());
    await loadDataForUser(currentUser?.id ?? null);
  }, [currentUser?.id, loadDataForUser]);

  // Restore session on mount
  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const user = await authService.restoreSession();
        if (!mounted) {
          return;
        }
        setCurrentUser(user);
        await loadDataForUser(user?.id ?? null);
      } catch (err) {
        console.error('Failed to initialize Speak Up Circle session:', err);
      } finally {
        if (mounted) {
          setIsInitializing(false);
        }
      }
    })();
    return () => {
      mounted = false;
    };
  }, [loadDataForUser]);

  // Real-time cross-tab & WebSocket sync subscription
  useEffect(() => {
    const unsubscribeSync = subscribeToSyncEvents(() => {
      void loadDataForUser(currentUser?.id ?? null);
    });
    const unsubscribeWs = chatService.connectWebSocket(() => {
      void loadDataForUser(currentUser?.id ?? null);
    });
    return () => {
      unsubscribeSync();
      unsubscribeWs();
    };
  }, [currentUser?.id, loadDataForUser]);

  const navigateTo = useCallback(
    (page: PageRoute) => {
      setActivePage(page);
      if (page === 'circles') {
        setSelectedCircleId(null);
      }
      if (page === 'profile' && currentUser) {
        setViewedProfileId(currentUser.id);
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [currentUser]
  );

  const openUserProfile = useCallback((userId: string) => {
    setViewedProfileId(userId);
    setActivePage('profile');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const openChatWithUser = useCallback((userId: string) => {
    setActiveChatPartnerId(userId);
    setActivePage('chat');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const openCircleDetails = useCallback((circleId: string | null) => {
    setSelectedCircleId(circleId);
    setActivePage('circles');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const login = useCallback(
    async (payload: LoginPayload) => {
      const { user } = await authService.login(payload);
      setCurrentUser(user);
      setViewedProfileId(user.id);
      setSelectedCircleId(null);
      setActivePage('circles');
      await loadDataForUser(user.id);
      showToast(`Welcome back, ${user.name}`, 'success');
    },
    [loadDataForUser, showToast]
  );

  const register = useCallback(
    async (payload: RegisterPayload) => {
      const { user } = await authService.register(payload);
      setCurrentUser(user);
      setViewedProfileId(user.id);
      setSelectedCircleId(null);
      setActivePage('circles');
      await loadDataForUser(user.id);
      showToast(`Account created! Welcome to Speak Up Circle, ${user.name}.`, 'success');
    },
    [loadDataForUser, showToast]
  );

  const logout = useCallback(async () => {
    await authService.logout();
    setCurrentUser(null);
    setMessages([]);
    setNotifications([]);
    setActiveChatPartnerId(null);
    setViewedProfileId(null);
    setSelectedCircleId(null);
    setActivePage('circles');
    showToast('You have been logged out.', 'info');
  }, [showToast]);

  const createPost = useCallback(
    async (payload: CreatePostPayload) => {
      if (!currentUser) {
        return;
      }
      await postService.createPost(currentUser.id, payload);
      await refreshAllData();
      showToast('Your post is now live.', 'success');
    },
    [currentUser, refreshAllData, showToast]
  );

  const updatePost = useCallback(
    async (postId: string, content: string) => {
      if (!currentUser) {
        return;
      }
      await postService.updatePost(postId, currentUser.id, content);
      await refreshAllData();
      showToast('Post updated.', 'success');
    },
    [currentUser, refreshAllData, showToast]
  );

  const deletePost = useCallback(
    async (postId: string) => {
      if (!currentUser) {
        return;
      }
      await postService.deletePost(postId, currentUser.id);
      await refreshAllData();
      showToast('Post deleted.', 'info');
    },
    [currentUser, refreshAllData, showToast]
  );

  const toggleLike = useCallback(
    async (postId: string) => {
      if (!currentUser) {
        return;
      }
      await postService.toggleLike(postId, currentUser.id);
      await refreshAllData();
    },
    [currentUser, refreshAllData]
  );

  const addComment = useCallback(
    async (postId: string, content: string) => {
      if (!currentUser) {
        return;
      }
      await postService.addComment(postId, currentUser.id, content);
      await refreshAllData();
    },
    [currentUser, refreshAllData]
  );

  const sharePost = useCallback(
    async (post: Post) => {
      const author = users.find((u) => u.id === post.authorId);
      const shareText = `${author ? `${author.name} (@${author.username})` : 'Speak Up Circle'}: "${post.content}"`;
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(shareText);
        }
      } catch {
        // Clipboard permission optional
      }
      await postService.recordShare(post.id);
      await refreshAllData();
      showToast('Post copied to clipboard for sharing.', 'success');
    },
    [refreshAllData, showToast, users]
  );

  const toggleFollow = useCallback(
    async (targetUserId: string) => {
      if (!currentUser) {
        return;
      }
      await userService.toggleFollow(currentUser.id, targetUserId);
      await refreshAllData();
    },
    [currentUser, refreshAllData]
  );

  const updateProfile = useCallback(
    async (payload: UpdateProfilePayload) => {
      if (!currentUser) {
        return;
      }
      const updated = await userService.updateProfile(currentUser.id, payload);
      setCurrentUser(updated);
      await refreshAllData();
      showToast('Profile saved.', 'success');
    },
    [currentUser, refreshAllData, showToast]
  );

  const sendMessage = useCallback(
    async (receiverId: string, content: string) => {
      if (!currentUser) {
        return;
      }
      setNow(new Date());
      await chatService.sendMessage(currentUser.id, receiverId, content);
      await refreshAllData();
    },
    [currentUser, refreshAllData]
  );

  const markConversationRead = useCallback(
    async (partnerId: string) => {
      if (!currentUser) {
        return;
      }
      await chatService.markConversationRead(currentUser.id, partnerId);
      await refreshAllData();
    },
    [currentUser, refreshAllData]
  );

  const markNotificationRead = useCallback(
    async (notificationId: string) => {
      await notificationService.markAsRead(notificationId);
      await refreshAllData();
    },
    [refreshAllData]
  );

  const markAllNotificationsRead = useCallback(async () => {
    if (!currentUser) {
      return;
    }
    await notificationService.markAllAsRead(currentUser.id);
    await refreshAllData();
    showToast('All notifications marked as read.', 'info');
  }, [currentUser, refreshAllData, showToast]);

  const toggleJoinCircle = useCallback(
    async (circleId: string) => {
      if (!currentUser) {
        return;
      }
      const currentCircle = circles.find((c) => c.id === circleId);
      const isCurrentlyMember = currentCircle
        ? currentCircle.members.includes(currentUser.id)
        : false;
      const updated = await circleService.toggleJoinCircle(
        circleId,
        currentUser.id,
        isCurrentlyMember
      );
      await refreshAllData();
      const joined = updated.members.includes(currentUser.id);
      showToast(
        joined ? `Joined ${updated.name}.` : `Left ${updated.name}.`,
        joined ? 'success' : 'info'
      );
    },
    [circles, currentUser, refreshAllData, showToast]
  );

  const toggleFollowCircle = useCallback(
    async (circleId: string) => {
      if (!currentUser) {
        return;
      }
      const currentCircle = circles.find((c) => c.id === circleId);
      const isCurrentlyFollowing = currentCircle
        ? currentCircle.followers.includes(currentUser.id)
        : false;
      const updated = await circleService.toggleFollowCircle(
        circleId,
        currentUser.id,
        isCurrentlyFollowing
      );
      await refreshAllData();
      const following = updated.followers.includes(currentUser.id);
      showToast(
        following ? `Following ${updated.name}.` : `Unfollowed ${updated.name}.`,
        'info'
      );
    },
    [circles, currentUser, refreshAllData, showToast]
  );

  const toggleEventRegistration = useCallback(
    async (eventId: string) => {
      if (!currentUser) {
        return;
      }
      const currentEvent = events.find((e) => e.id === eventId);
      const isCurrentlyRegistered = currentEvent
        ? currentEvent.participants.includes(currentUser.id)
        : false;
      const updated = await circleService.toggleEventRegistration(
        eventId,
        currentUser.id,
        isCurrentlyRegistered
      );
      await refreshAllData();
      const registered = updated.participants.includes(currentUser.id);
      showToast(
        registered
          ? `Registered for ${updated.title}.`
          : `Registration cancelled for ${updated.title}.`,
        registered ? 'success' : 'info'
      );
    },
    [currentUser, events, refreshAllData, showToast]
  );

  const createAnnouncement = useCallback(
    async (payload: CreateAnnouncementPayload) => {
      if (!currentUser) {
        return;
      }
      await circleService.createAnnouncement(currentUser.id, payload);
      await refreshAllData();
      showToast('Announcement posted to circle.', 'success');
    },
    [currentUser, refreshAllData, showToast]
  );

  const userMap = useMemo(() => {
    const map = new Map<string, User>();
    users.forEach((u) => map.set(u.id, u));
    return map;
  }, [users]);

  const circleMap = useMemo(() => {
    const map = new Map<string, Circle>();
    circles.forEach((c) => map.set(c.id, c));
    return map;
  }, [circles]);

  const getUserById = useCallback((userId: string) => userMap.get(userId), [userMap]);
  const getCircleById = useCallback(
    (circleId: string) => circleMap.get(circleId),
    [circleMap]
  );

  const unreadNotificationsCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications]
  );

  const unreadMessagesCount = useMemo(() => {
    if (!currentUser) {
      return 0;
    }
    return messages.filter((m) => m.receiverId === currentUser.id && !m.read).length;
  }, [currentUser, messages]);

  const value: AppContextValue = {
    currentUser,
    isInitializing,
    users,
    posts,
    messages,
    notifications,
    circles,
    events,
    announcements,
    unreadNotificationsCount,
    unreadMessagesCount,
    now,
    activePage,
    viewedProfileId,
    activeChatPartnerId,
    selectedCircleId,
    theme,
    toggleTheme,
    toast,
    clearToast,
    showToast,
    navigateTo,
    openUserProfile,
    openChatWithUser,
    openCircleDetails,
    login,
    register,
    logout,
    refreshAllData,
    createPost,
    updatePost,
    deletePost,
    toggleLike,
    addComment,
    sharePost,
    toggleFollow,
    updateProfile,
    sendMessage,
    markConversationRead,
    markNotificationRead,
    markAllNotificationsRead,
    toggleJoinCircle,
    toggleFollowCircle,
    toggleEventRegistration,
    createAnnouncement,
    getUserById,
    getCircleById,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used inside AppProvider');
  }
  return ctx;
}
