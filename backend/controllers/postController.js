import { all, get, run } from '../config/database.js';

function parseId(rawId) {
  const num = Number(rawId);
  return Number.isInteger(num) && num > 0 ? num : null;
}

async function hydratePosts(postRows) {
  const [likeRows, commentRows] = await Promise.all([
    all('SELECT post_id, user_id FROM post_likes'),
    all('SELECT id, post_id, author_id, content, created_at FROM post_comments ORDER BY created_at ASC'),
  ]);

  return postRows.map((p) => ({
    id: String(p.id),
    authorId: String(p.author_id),
    circleId: p.circle_id ? String(p.circle_id) : undefined,
    content: p.content,
    topic: p.topic,
    imageUrl: p.image_url || undefined,
    likes: likeRows.filter((l) => l.post_id === p.id).map((l) => String(l.user_id)),
    comments: commentRows
      .filter((c) => c.post_id === p.id)
      .map((c) => ({
        id: String(c.id),
        postId: String(c.post_id),
        authorId: String(c.author_id),
        content: c.content,
        createdAt: c.created_at,
      })),
    sharesCount: Number(p.shares_count || 0),
    createdAt: p.created_at,
    updatedAt: p.updated_at || undefined,
  }));
}

export const postController = {
  async getAllPosts(_req, res, next) {
    try {
      const rows = await all('SELECT * FROM posts ORDER BY created_at DESC');
      const posts = await hydratePosts(rows);
      return res.status(200).json({ posts });
    } catch (error) {
      return next(error);
    }
  },

  async createPost(req, res, next) {
    try {
      const content = String(req.body?.content || '').trim();
      const topic = String(req.body?.topic || 'Community').trim();
      const imageUrl = String(req.body?.imageUrl || '').trim();
      const circleId = req.body?.circleId ? parseId(req.body.circleId) : null;

      if (!content) {
        return res.status(400).json({ message: 'Post content cannot be empty.' });
      }
      if (
        imageUrl &&
        !imageUrl.startsWith('data:image/') &&
        !imageUrl.startsWith('https://') &&
        !imageUrl.startsWith('http://')
      ) {
        return res.status(400).json({ message: 'Invalid image URL.' });
      }

      const result = await run(
        `INSERT INTO posts (author_id, circle_id, content, topic, image_url)
         VALUES (?, ?, ?, ?, ?)`,
        [req.user.id, circleId, content, topic, imageUrl]
      );

      const createdRow = await get('SELECT * FROM posts WHERE id = ?', [result.lastID]);
      const [post] = await hydratePosts([createdRow]);
      return res.status(201).json({ post });
    } catch (error) {
      return next(error);
    }
  },

  async updatePost(req, res, next) {
    try {
      const postId = parseId(req.params.id);
      if (!postId) {
        return res.status(400).json({ message: 'Invalid post ID.' });
      }
      const content = String(req.body?.content || '').trim();
      if (!content) {
        return res.status(400).json({ message: 'Post content cannot be empty.' });
      }

      const existing = await get('SELECT * FROM posts WHERE id = ?', [postId]);
      if (!existing) {
        return res.status(404).json({ message: 'Post not found.' });
      }
      if (existing.author_id !== req.user.id) {
        return res.status(403).json({ message: 'You can only edit your own posts.' });
      }

      await run(
        'UPDATE posts SET content = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
        [content, postId]
      );

      const updatedRow = await get('SELECT * FROM posts WHERE id = ?', [postId]);
      const [post] = await hydratePosts([updatedRow]);
      return res.status(200).json({ post });
    } catch (error) {
      return next(error);
    }
  },

  async deletePost(req, res, next) {
    try {
      const postId = parseId(req.params.id);
      if (!postId) {
        return res.status(400).json({ message: 'Invalid post ID.' });
      }

      const existing = await get('SELECT * FROM posts WHERE id = ?', [postId]);
      if (!existing) {
        return res.status(404).json({ message: 'Post not found.' });
      }
      if (existing.author_id !== req.user.id) {
        return res.status(403).json({ message: 'You can only delete your own posts.' });
      }

      await run('DELETE FROM posts WHERE id = ?', [postId]);
      return res.status(204).send();
    } catch (error) {
      return next(error);
    }
  },

  async toggleLike(req, res, next) {
    try {
      const postId = parseId(req.params.id);
      if (!postId) {
        return res.status(400).json({ message: 'Invalid post ID.' });
      }

      const postRow = await get('SELECT * FROM posts WHERE id = ?', [postId]);
      if (!postRow) {
        return res.status(404).json({ message: 'Post not found.' });
      }

      const existingLike = await get(
        'SELECT id FROM post_likes WHERE post_id = ? AND user_id = ?',
        [postId, req.user.id]
      );

      if (existingLike) {
        await run('DELETE FROM post_likes WHERE id = ?', [existingLike.id]);
      } else {
        await run('INSERT INTO post_likes (post_id, user_id) VALUES (?, ?)', [
          postId,
          req.user.id,
        ]);
        if (postRow.author_id !== req.user.id) {
          await run(
            'INSERT INTO notifications (user_id, title, message) VALUES (?, ?, ?)',
            [
              postRow.author_id,
              'New post like',
              `${req.user.name} liked your post.`,
            ]
          );
        }
      }

      const refreshedRow = await get('SELECT * FROM posts WHERE id = ?', [postId]);
      const [post] = await hydratePosts([refreshedRow]);
      return res.status(200).json({ post });
    } catch (error) {
      return next(error);
    }
  },

  async addComment(req, res, next) {
    try {
      const postId = parseId(req.params.id);
      if (!postId) {
        return res.status(400).json({ message: 'Invalid post ID.' });
      }
      const content = String(req.body?.content || '').trim();
      if (!content) {
        return res.status(400).json({ message: 'Comment cannot be empty.' });
      }

      const postRow = await get('SELECT * FROM posts WHERE id = ?', [postId]);
      if (!postRow) {
        return res.status(404).json({ message: 'Post not found.' });
      }

      const result = await run(
        'INSERT INTO post_comments (post_id, author_id, content) VALUES (?, ?, ?)',
        [postId, req.user.id, content]
      );

      if (postRow.author_id !== req.user.id) {
        await run(
          'INSERT INTO notifications (user_id, title, message) VALUES (?, ?, ?)',
          [
            postRow.author_id,
            'New comment on your post',
            `${req.user.name}: ${content.slice(0, 100)}`,
          ]
        );
      }

      const row = await get('SELECT * FROM post_comments WHERE id = ?', [result.lastID]);
      return res.status(201).json({
        comment: {
          id: String(row.id),
          postId: String(row.post_id),
          authorId: String(row.author_id),
          content: row.content,
          createdAt: row.created_at,
        },
      });
    } catch (error) {
      return next(error);
    }
  },

  async recordShare(req, res, next) {
    try {
      const postId = parseId(req.params.id);
      if (!postId) {
        return res.status(400).json({ message: 'Invalid post ID.' });
      }

      const postRow = await get('SELECT * FROM posts WHERE id = ?', [postId]);
      if (!postRow) {
        return res.status(404).json({ message: 'Post not found.' });
      }

      await run('UPDATE posts SET shares_count = shares_count + 1 WHERE id = ?', [
        postId,
      ]);

      const refreshedRow = await get('SELECT * FROM posts WHERE id = ?', [postId]);
      const [post] = await hydratePosts([refreshedRow]);
      return res.status(200).json({ post });
    } catch (error) {
      return next(error);
    }
  },
};
