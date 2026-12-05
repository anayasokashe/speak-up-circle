export type PageRoute =
  | 'circles'
  | 'events'
  | 'feed'
  | 'search'
  | 'chat'
  | 'notifications'
  | 'profile';

export type PostTopic = 'All' | 'Community' | 'Ideas' | 'Questions' | 'Updates';

export type CircleCategory =
  | 'All'
  | 'Technology'
  | 'Coding'
  | 'AI & ML'
  | 'Web Development'
  | 'Sports'
  | 'Arts'
  | 'Photography'
  | 'Reading'
  | 'Music'
  | 'Entrepreneurship';

export type CircleIconName =
  | 'cpu'
  | 'code'
  | 'brain'
  | 'globe'
  | 'trophy'
  | 'palette'
  | 'camera'
  | 'book'
  | 'music'
  | 'rocket';

export interface User {
  id: string;
  name: string;
  username: string;
  email: string;
  passwordHash?: string;
  avatarUrl: string;
  bio: string;
  location: string;
  joinedAt: string;
  followers: string[];
  following: string[];
}

export interface CircleAnnouncement {
  id: string;
  circleId: string;
  title: string;
  content: string;
  authorId?: string;
  createdAt: string;
}

export interface Circle {
  id: string;
  name: string;
  category: Exclude<CircleCategory, 'All'>;
  description: string;
  icon: CircleIconName;
  activities: string[];
  members: string[];
  followers: string[];
  createdAt: string;
}

export interface CircleEvent {
  id: string;
  circleId: string;
  title: string;
  description: string;
  location: string;
  startsAt: string;
  endsAt: string;
  eventTimeLabel?: string;
  status?: 'upcoming' | 'past';
  participants: string[];
}

export interface Comment {
  id: string;
  postId: string;
  authorId: string;
  content: string;
  createdAt: string;
}

export interface Post {
  id: string;
  authorId: string;
  circleId?: string;
  content: string;
  topic: Exclude<PostTopic, 'All'>;
  imageUrl?: string;
  likes: string[];
  comments: Comment[];
  sharesCount: number;
  createdAt: string;
  updatedAt?: string;
}

export interface ChatMessage {
  id: string;
  senderId: string;
  receiverId: string;
  content: string;
  createdAt: string;
  read: boolean;
}

export type NotificationType =
  | 'like'
  | 'comment'
  | 'follow'
  | 'message'
  | 'circle_join'
  | 'event_register';

export interface NotificationItem {
  id: string;
  recipientId: string;
  actorId?: string;
  circleId?: string;
  eventId?: string;
  type: NotificationType;
  postId?: string;
  title?: string;
  messagePreview?: string;
  createdAt: string;
  read: boolean;
}

export interface AuthSession {
  userId: string;
  token: string;
  loggedInAt: string;
}

export interface RegisterPayload {
  name: string;
  username: string;
  email: string;
  password: string;
  bio?: string;
  location?: string;
}

export interface LoginPayload {
  emailOrUsername: string;
  password: string;
}

export interface CreatePostPayload {
  content: string;
  topic: Exclude<PostTopic, 'All'>;
  circleId?: string;
  imageUrl?: string;
}

export interface UpdateProfilePayload {
  name: string;
  bio: string;
  location: string;
  avatarUrl?: string;
}

export interface CreateAnnouncementPayload {
  circleId: string;
  title: string;
  content: string;
}
