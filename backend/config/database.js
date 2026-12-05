import { createRequire } from 'module';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const require = createRequire(import.meta.url);

const defaultDbPath = path.resolve(__dirname, '..', 'database', 'speak_up_circle.sqlite');
let resolvedDbPath = process.env.DB_PATH
  ? path.resolve(process.cwd(), process.env.DB_PATH)
  : defaultDbPath;

try {
  fs.mkdirSync(path.dirname(resolvedDbPath), { recursive: true });
  fs.accessSync(path.dirname(resolvedDbPath), fs.constants.W_OK);
} catch (err) {
  if (!process.env.DB_PATH) {
    resolvedDbPath = path.join(os.tmpdir(), 'speak_up_circle', 'speak_up_circle.sqlite');
    fs.mkdirSync(path.dirname(resolvedDbPath), { recursive: true });
  } else {
    throw err;
  }
}

let driverPromise = null;

async function getDriver() {
  if (driverPromise) {
    return driverPromise;
  }

  driverPromise = (async () => {
    try {
      const sqlite3 = require('sqlite3').verbose();
      const db = new sqlite3.Database(resolvedDbPath);
      return {
        type: 'sqlite3',
        db,
        run(sql, params = []) {
          return new Promise((resolve, reject) => {
            db.run(sql, params, function onRun(err) {
              if (err) {
                reject(err);
                return;
              }
              resolve({ lastID: this.lastID, changes: this.changes });
            });
          });
        },
        get(sql, params = []) {
          return new Promise((resolve, reject) => {
            db.get(sql, params, (err, row) => {
              if (err) {
                reject(err);
                return;
              }
              resolve(row || null);
            });
          });
        },
        all(sql, params = []) {
          return new Promise((resolve, reject) => {
            db.all(sql, params, (err, rows) => {
              if (err) {
                reject(err);
                return;
              }
              resolve(rows || []);
            });
          });
        },
        exec(sql) {
          return new Promise((resolve, reject) => {
            db.exec(sql, (err) => {
              if (err) {
                reject(err);
                return;
              }
              resolve();
            });
          });
        },
      };
    } catch {
      const { DatabaseSync } = await import('node:sqlite');
      const syncDb = new DatabaseSync(resolvedDbPath);
      syncDb.exec('PRAGMA foreign_keys = ON;');
      const normalize = (params = []) =>
        params.map((p) => (p === undefined ? null : typeof p === 'boolean' ? (p ? 1 : 0) : p));

      return {
        type: 'node:sqlite',
        db: syncDb,
        async run(sql, params = []) {
          const res = syncDb.prepare(sql).run(...normalize(params));
          return {
            lastID: Number(res.lastInsertRowid || 0),
            changes: Number(res.changes || 0),
          };
        },
        async get(sql, params = []) {
          const row = syncDb.prepare(sql).get(...normalize(params));
          return row ? { ...row } : null;
        },
        async all(sql, params = []) {
          const rows = syncDb.prepare(sql).all(...normalize(params));
          return (rows || []).map((r) => ({ ...r }));
        },
        async exec(sql) {
          syncDb.exec(sql);
        },
      };
    }
  })();

  return driverPromise;
}

export async function run(sql, params = []) {
  const driver = await getDriver();
  return driver.run(sql, params);
}

export async function get(sql, params = []) {
  const driver = await getDriver();
  return driver.get(sql, params);
}

export async function all(sql, params = []) {
  const driver = await getDriver();
  return driver.all(sql, params);
}

export async function exec(sql) {
  const driver = await getDriver();
  return driver.exec(sql);
}

function formatOffsetDate(daysOffset) {
  const date = new Date();
  date.setDate(date.getDate() + daysOffset);
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

const INITIAL_CIRCLES = [
  {
    circle_name: 'Technology Circle',
    description:
      'Explore modern computing systems, cloud infrastructure, digital tools, and emerging tech trends.',
    category: 'Technology',
    image: 'cpu',
  },
  {
    circle_name: 'Coding Circle',
    description:
      'Practice algorithms, clean code architecture, debugging techniques, and collaborative problem solving.',
    category: 'Coding',
    image: 'code',
  },
  {
    circle_name: 'Artificial Intelligence Circle',
    description:
      'Discuss machine learning pipelines, neural networks, applied AI engineering, and ethical models.',
    category: 'AI & ML',
    image: 'brain',
  },
  {
    circle_name: 'Web Development Circle',
    description:
      'Build accessible, responsive full-stack web applications using modern frontend and backend tooling.',
    category: 'Web Development',
    image: 'globe',
  },
  {
    circle_name: 'Sports Circle',
    description:
      'Coordinate campus athletics, weekend fitness runs, court games, and community tournaments.',
    category: 'Sports',
    image: 'trophy',
  },
  {
    circle_name: 'Photography Circle',
    description:
      'Sharpen composition, lighting, documentary storytelling, and photo editing through peer walks.',
    category: 'Photography',
    image: 'camera',
  },
  {
    circle_name: 'Music Circle',
    description:
      'Collaborate on acoustic jams, songwriting, audio production, and live listening sessions.',
    category: 'Music',
    image: 'music',
  },
  {
    circle_name: 'Entrepreneurship Circle',
    description:
      'Validate ideas, refine pitches, showcase prototypes, and learn from early-stage builders.',
    category: 'Entrepreneurship',
    image: 'rocket',
  },
  {
    circle_name: 'Reading Circle',
    description:
      'Read together across technology, literature, and essays with structured group discussions.',
    category: 'Reading',
    image: 'book',
  },
  {
    circle_name: 'Arts Circle',
    description:
      'Share sketching, illustration, painting, and visual design critiques in a welcoming space.',
    category: 'Arts',
    image: 'palette',
  },
];

let initPromise = null;

export async function initializeDatabase() {
  if (initPromise) {
    return initPromise;
  }

  initPromise = (async () => {
    const schemaPath = path.resolve(__dirname, '..', 'models', 'schema.sql');
    const schemaSql = fs.readFileSync(schemaPath, 'utf8');
    await exec(schemaSql);

    // Seed initial circles ONLY when circles table is empty (0 fake users, 0 fake followers/members)
    const circleCountRow = await get('SELECT COUNT(*) AS count FROM circles');
    if (!circleCountRow || circleCountRow.count === 0) {
      for (const circle of INITIAL_CIRCLES) {
        await run(
          `INSERT INTO circles (circle_name, description, category, image, status)
           VALUES (?, ?, ?, ?, 'active')`,
          [circle.circle_name, circle.description, circle.category, circle.image]
        );
      }
    }

    // Seed initial upcoming & past events ONLY when events table is empty (0 fake registrations)
    const eventCountRow = await get('SELECT COUNT(*) AS count FROM events');
    if (!eventCountRow || eventCountRow.count === 0) {
      const circleRows = await all('SELECT id, circle_name FROM circles');
      const circleIdByName = new Map(circleRows.map((c) => [c.circle_name, c.id]));

      const initialEvents = [
        {
          circle: 'Artificial Intelligence Circle',
          title: 'AI and Machine Learning Workshop',
          description:
            'Hands-on session covering dataset preparation, model training fundamentals, and practical evaluation metrics.',
          date: formatOffsetDate(2),
          time: '2:00 PM - 4:00 PM',
          location: 'Seminar Hall B',
          status: 'upcoming',
        },
        {
          circle: 'Web Development Circle',
          title: 'Web Development Workshop',
          description:
            'Build a full-stack React and Express application with clean REST endpoints and SQLite persistence.',
          date: formatOffsetDate(4),
          time: '11:00 AM - 1:30 PM',
          location: 'Studio North · Room 102',
          status: 'upcoming',
        },
        {
          circle: 'Coding Circle',
          title: 'Coding Competition',
          description:
            'Timed algorithmic problem-solving challenge focused on data structures, clean logic, and efficiency.',
          date: formatOffsetDate(6),
          time: '10:00 AM - 12:30 PM',
          location: 'Innovation Lab · Room 204',
          status: 'upcoming',
        },
        {
          circle: 'Technology Circle',
          title: 'Technical Quiz',
          description:
            'Multi-round quiz covering computer science fundamentals, web standards, and modern systems.',
          date: formatOffsetDate(8),
          time: '4:00 PM - 5:30 PM',
          location: 'Community Auditorium',
          status: 'upcoming',
        },
        {
          circle: 'Entrepreneurship Circle',
          title: 'Project Exhibition',
          description:
            'Open showcase for circles and builders to present working prototypes and gather peer feedback.',
          date: formatOffsetDate(11),
          time: '1:00 PM - 4:30 PM',
          location: 'Central Atrium Hall',
          status: 'upcoming',
        },
        {
          circle: 'Reading Circle',
          title: 'Group Discussion',
          description:
            'Moderated open-floor discussion on collaborative learning, technology ethics, and creative habits.',
          date: formatOffsetDate(13),
          time: '5:00 PM - 6:30 PM',
          location: 'Reading Lounge · 2nd Floor',
          status: 'upcoming',
        },
        {
          circle: 'Entrepreneurship Circle',
          title: 'Entrepreneurship Session',
          description:
            'Interactive roundtable on validating early product ideas, scoping MVPs, and user research.',
          date: formatOffsetDate(15),
          time: '3:00 PM - 4:30 PM',
          location: 'Founders Studio · Room 301',
          status: 'upcoming',
        },
        {
          circle: 'Coding Circle',
          title: 'Open Source Starter Sprint',
          description:
            'Completed collaborative session on Git workflows, issue triage, and documentation.',
          date: formatOffsetDate(-5),
          time: '3:00 PM - 5:00 PM',
          location: 'Innovation Lab · Room 204',
          status: 'past',
        },
        {
          circle: 'Photography Circle',
          title: 'Golden Hour Photo Walk',
          description:
            'Completed outdoor photography walk exploring framing and natural lighting.',
          date: formatOffsetDate(-9),
          time: '4:30 PM - 6:00 PM',
          location: 'Waterfront Park Entrance',
          status: 'past',
        },
      ];

      for (const ev of initialEvents) {
        const cid = circleIdByName.get(ev.circle) || circleRows[0]?.id;
        if (cid) {
          await run(
            `INSERT INTO events (circle_id, event_title, description, event_date, event_time, location, status)
             VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [cid, ev.title, ev.description, ev.date, ev.time, ev.location, ev.status]
          );
        }
      }
    }

    // Seed official circle schedule announcements ONLY when announcements table is empty (no fake users)
    const annCountRow = await get('SELECT COUNT(*) AS count FROM announcements');
    if (!annCountRow || annCountRow.count === 0) {
      const circleRows = await all('SELECT id, circle_name FROM circles');
      const circleIdByName = new Map(circleRows.map((c) => [c.circle_name, c.id]));

      const officialAnnouncements = [
        {
          circle: 'Artificial Intelligence Circle',
          title: 'AI and Machine Learning Workshop Open for Registration',
          description:
            'Registration is now open for the upcoming AI and Machine Learning Workshop in Seminar Hall B.',
        },
        {
          circle: 'Web Development Circle',
          title: 'Web Development Workshop Prerequisites',
          description:
            'Bring a laptop with Node.js and VS Code installed to follow along during the live build.',
        },
        {
          circle: 'Coding Circle',
          title: 'Coding Competition Schedule Announced',
          description:
            'Check the Events tab to reserve your seat for the upcoming Coding Competition.',
        },
        {
          circle: 'Entrepreneurship Circle',
          title: 'Project Exhibition & Entrepreneurship Session Lineup',
          description:
            'Both the Project Exhibition and Entrepreneurship Session are open for participant registration.',
        },
      ];

      for (const ann of officialAnnouncements) {
        const cid = circleIdByName.get(ann.circle);
        if (cid) {
          await run(
            `INSERT INTO announcements (circle_id, user_id, title, description)
             VALUES (?, NULL, ?, ?)`,
            [cid, ann.title, ann.description]
          );
        }
      }
    }
  })();

  return initPromise;
}
