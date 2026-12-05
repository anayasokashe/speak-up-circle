import type {
  ChatMessage,
  Circle,
  CircleAnnouncement,
  CircleEvent,
  NotificationItem,
  Post,
  User,
} from '../types';

function relativeLocalDayTime(daysOffset: number, hour: number, minute: number): string {
  const now = new Date();
  const target = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate() + daysOffset,
    hour,
    minute,
    0,
    0
  );
  return target.toISOString();
}

/**
 * Clean platform catalog of Circles and scheduled Events.
 * Strictly ZERO pre-existing users, fake members, fake followers,
 * fake participants, sample posts, sample messages, or sample notifications.
 */
export function createInitialSeedData(): {
  users: User[];
  posts: Post[];
  messages: ChatMessage[];
  notifications: NotificationItem[];
  circles: Circle[];
  events: CircleEvent[];
  announcements: CircleAnnouncement[];
} {
  const nowIso = new Date().toISOString();

  const circles: Circle[] = [
    {
      id: 'circle-tech',
      name: 'Tech Innovators Circle',
      category: 'Technology',
      description:
        'Explore modern web systems, cloud architecture, developer tools, and emerging technologies through open peer sessions.',
      icon: 'cpu',
      activities: [
        'Weekly architecture breakdowns',
        'Web Development Workshop series',
        'Tech Quiz nights and system design demos',
      ],
      members: [],
      followers: [],
      createdAt: nowIso,
    },
    {
      id: 'circle-coding',
      name: 'Clean Code & Algorithms',
      category: 'Coding',
      description:
        'Practice structured problem-solving, clean code patterns, debugging strategies, and collaborative programming challenges.',
      icon: 'code',
      activities: [
        'Hands-on Coding Workshop sessions',
        'Pair programming and code reviews',
        'Open-source contribution sprints',
      ],
      members: [],
      followers: [],
      createdAt: nowIso,
    },
    {
      id: 'circle-aiml',
      name: 'AI & Machine Learning Lab',
      category: 'AI & ML',
      description:
        'Learn and discuss machine learning fundamentals, applied AI workflows, model evaluation, and responsible engineering.',
      icon: 'brain',
      activities: [
        'Guided AI/ML Session study talks',
        'Paper reading and dataset experiments',
        'Applied prototype reviews',
      ],
      members: [],
      followers: [],
      createdAt: nowIso,
    },
    {
      id: 'circle-sports',
      name: 'Active Athletics Circle',
      category: 'Sports',
      description:
        'Connect around running groups, court sports, fitness routines, and friendly community tournaments.',
      icon: 'trophy',
      activities: [
        'Weekend morning run clubs',
        'Team scrimmages and track meetups',
        'Recovery and training check-ins',
      ],
      members: [],
      followers: [],
      createdAt: nowIso,
    },
    {
      id: 'circle-arts',
      name: 'Studio & Visual Arts',
      category: 'Arts',
      description:
        'A welcoming space for sketching, illustration, painting, and constructive visual design critiques.',
      icon: 'palette',
      activities: [
        'Open studio sketch sessions',
        'Portfolio and concept feedback',
        'Mixed-media showcases',
      ],
      members: [],
      followers: [],
      createdAt: nowIso,
    },
    {
      id: 'circle-photography',
      name: 'Lens & Light Collective',
      category: 'Photography',
      description:
        'Sharpen your eye for composition, natural lighting, documentary storytelling, and photo editing.',
      icon: 'camera',
      activities: [
        'Neighborhood photo walks',
        'Lighting & framing critiques',
        'Seasonal photo zine projects',
      ],
      members: [],
      followers: [],
      createdAt: nowIso,
    },
    {
      id: 'circle-reading',
      name: 'Open Pages Reading Circle',
      category: 'Reading',
      description:
        'Read together across fiction, essays, science, and technology—followed by thoughtful group discussions.',
      icon: 'book',
      activities: [
        'Bi-weekly Group Discussion meetups',
        'Shared reading notes and takeaways',
        'Member book recommendations',
      ],
      members: [],
      followers: [],
      createdAt: nowIso,
    },
    {
      id: 'circle-music',
      name: 'Soundscape & Jam Circle',
      category: 'Music',
      description:
        'Collaborate on acoustic jams, music production, songwriting feedback, and listening sessions.',
      icon: 'music',
      activities: [
        'Acoustic jam evenings',
        'Beatmaking & audio mixing tips',
        'Curated album listening hours',
      ],
      members: [],
      followers: [],
      createdAt: nowIso,
    },
    {
      id: 'circle-entrepreneurship',
      name: 'Founders & Builders Guild',
      category: 'Entrepreneurship',
      description:
        'Share startup ideas, validate early products, practice pitches, and learn from fellow builders.',
      icon: 'rocket',
      activities: [
        'Project Exhibition showcases',
        'Product discovery & pitch feedback',
        'Early-stage founder roundtables',
      ],
      members: [],
      followers: [],
      createdAt: nowIso,
    },
  ];

  const events: CircleEvent[] = [
    {
      id: 'event-coding-workshop',
      circleId: 'circle-coding',
      title: 'Coding Workshop',
      description:
        'Interactive coding session covering modular problem solving, clean TypeScript/JavaScript functions, and debugging exercises.',
      location: 'Innovation Lab · Room 204',
      startsAt: relativeLocalDayTime(2, 10, 0),
      endsAt: relativeLocalDayTime(2, 12, 30),
      participants: [],
    },
    {
      id: 'event-aiml-session',
      circleId: 'circle-aiml',
      title: 'AI/ML Session',
      description:
        'Practical introduction to machine learning pipelines, feature engineering, and evaluating real-world model outputs.',
      location: 'Seminar Hall B',
      startsAt: relativeLocalDayTime(4, 14, 0),
      endsAt: relativeLocalDayTime(4, 16, 0),
      participants: [],
    },
    {
      id: 'event-webdev-workshop',
      circleId: 'circle-tech',
      title: 'Web Development Workshop',
      description:
        'Build a responsive, accessible React interface from scratch with clean component architecture and state management.',
      location: 'Studio North · Main Floor',
      startsAt: relativeLocalDayTime(6, 11, 0),
      endsAt: relativeLocalDayTime(6, 13, 30),
      participants: [],
    },
    {
      id: 'event-tech-quiz',
      circleId: 'circle-tech',
      title: 'Tech Quiz',
      description:
        'Friendly multi-round quiz covering web fundamentals, algorithms, computer science history, and modern engineering.',
      location: 'Community Auditorium',
      startsAt: relativeLocalDayTime(8, 16, 0),
      endsAt: relativeLocalDayTime(8, 17, 30),
      participants: [],
    },
    {
      id: 'event-project-exhibition',
      circleId: 'circle-entrepreneurship',
      title: 'Project Exhibition',
      description:
        'Open floor exhibition to demo prototypes, exchange feedback with peers, and connect with collaborators across circles.',
      location: 'Central Atrium Hall',
      startsAt: relativeLocalDayTime(11, 13, 0),
      endsAt: relativeLocalDayTime(11, 16, 30),
      participants: [],
    },
    {
      id: 'event-group-discussion',
      circleId: 'circle-reading',
      title: 'Group Discussion',
      description:
        'Moderated roundtable exploring how thoughtful communities collaborate, share knowledge, and build lasting habits.',
      location: 'Reading Lounge · 2nd Floor',
      startsAt: relativeLocalDayTime(13, 17, 0),
      endsAt: relativeLocalDayTime(13, 18, 30),
      participants: [],
    },
    // Past Events (with 0 fake participants)
    {
      id: 'event-past-opensource',
      circleId: 'circle-coding',
      title: 'Open Source Starter Sprint',
      description:
        'Walkthrough of repository structure, pull request etiquette, and writing clear issue reproductions.',
      location: 'Innovation Lab · Room 204',
      startsAt: relativeLocalDayTime(-5, 15, 0),
      endsAt: relativeLocalDayTime(-5, 17, 0),
      participants: [],
    },
    {
      id: 'event-past-photowalk',
      circleId: 'circle-photography',
      title: 'Golden Hour Photo Walk',
      description:
        'Outdoor photography walk focusing on natural light, street framing, and candid architectural compositions.',
      location: 'Waterfront Park Entrance',
      startsAt: relativeLocalDayTime(-9, 16, 30),
      endsAt: relativeLocalDayTime(-9, 18, 0),
      participants: [],
    },
  ];

  const announcements: CircleAnnouncement[] = [
    {
      id: 'ann-coding-1',
      circleId: 'circle-coding',
      title: 'Coding Workshop Registration Open',
      content:
        'Bring a laptop with your favorite code editor ready. Starter repository links will be shared at the start of the session.',
      createdAt: relativeLocalDayTime(0, 8, 30),
    },
    {
      id: 'ann-aiml-1',
      circleId: 'circle-aiml',
      title: 'AI/ML Session Topic Schedule',
      content:
        'This week’s session focuses on dataset preparation, baseline metrics, and interpreting model predictions.',
      createdAt: relativeLocalDayTime(-1, 11, 0),
    },
    {
      id: 'ann-tech-1',
      circleId: 'circle-tech',
      title: 'Web Development Workshop & Tech Quiz Lineup',
      content:
        'Registration is open for both the Web Development Workshop and the upcoming Tech Quiz in the Community Auditorium.',
      createdAt: relativeLocalDayTime(-1, 15, 45),
    },
    {
      id: 'ann-founders-1',
      circleId: 'circle-entrepreneurship',
      title: 'Call for Project Exhibition Demos',
      content:
        'Register for the Project Exhibition if you would like to showcase an early prototype or product idea.',
      createdAt: relativeLocalDayTime(-2, 10, 15),
    },
  ];

  return {
    users: [],
    posts: [],
    messages: [],
    notifications: [],
    circles,
    events,
    announcements,
  };
}
