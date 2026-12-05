import { createId, dbAll, dbGet, dbRun } from '../config/database.js';

async function hydratePost(row) {
  if (!row) {
    return null;
  }

  const [likeRows, commentRows] = await Promise.all([
    dbAll('SELECT user_id FROM Post_Likes WHERE post_id = ?', [row.id]),
    dbAll('SELECT * FROM Comments WHERE post_id = ? ORDER BY created_at ASC', [
      row.id,
    ]),
  ]);

  return {
    id: row.id,
    authorId: row.author_id,
    circleId: row.circle_id || undefined,
    content: row.content,
    topic: row.topic,
    imageUrl: row.image_url || undefined,
    likes: likeRows.map((l) => l.user_id),
    comments: commentRows.map((c) => ({
      id: c.id,
      postId: c.post_id,
      authorId: c.author_id,
      content: c.content,
      createdAt: c.created_at,
    })),
    sharesCount: row.shares_count || 0,
    createdAt: row.created_at,
    updatedAt: row.updated_at || undefined,
  };
}

export async function getAllPosts() {
  const rows = await dbAll('SELECT * FROM Posts ORDER BY created_at DESC');
  return Promise.all(rows.map(hydratePost));
}

export async function getPostById(postId) {
  const row = await dbGet('SELECT * FROM Posts WHERE id = ?', [postId]);
  return hydratePost(row);
}

export async function createPost({ authorId, circleId, content, topic, imageUrl }) {
  const id = createId('post');
  const createdAt = new Date().toISOString();
  await dbRun(
    `INSERT INTO Posts (id, author_id, circle_id, content, topic, image_url, shares_count, created_at)
     VALUES (?, ?, ?, ?, ?, ?, 0, ?)`,
    [id, authorId, circleId || null, content, topic || 'Community', imageUrl || null, createdAt]
  );
  return getPostById(id);
}

export async function updatePostContent(postId, content) {
  const updatedAt = new Date().toISOString();
  await dbRun('UPDATE Posts SET content = ?, updated_at = ? WHERE id = ?', [
    content,
    updatedAt,
    postId,
  ]);
  return getPostById(postId);
}

export async function deletePostById(postId) {
  await dbRun('DELETE FROM Posts WHERE id = ?', [postId]);
}

export async function togglePostLike(postId, userId) {
  const existing = await dbGet(
    'SELECT id FROM Post_Likes WHERE post_id = ? AND user_id = ?',
    [postId, userId]
  );
  let liked = false;
  if (existing) {
    await dbRun('DELETE FROM Post_Likes WHERE id = ?', [existing.id]);
  } else {
    await dbRun(
      'INSERT INTO Post_Likes (id, post_id, user_id, created_at) VALUES (?, ?, ?, ?)',
      [createId('pl'), postId, userId, new Date().toISOString()]
    );
    liked = true;
  }
  const post = await getPostById(postId);
  return { post, liked };
}

export async function addPostComment(postId, authorId, content) {
  const id = createId('comment');
  const createdAt = new Date().toISOString();
  await dbRun(
    'INSERT INTO Comments (id, post_id, author_id, content, created_at) VALUES (?, ?, ?, ?, ?)',
    [id, postId, authorId, content, createdAt]
  );
  return {
    id,
    postId,
    authorId,
    content,
    createdAt,
  };
}

export async function incrementPostShare(postId) {
  await dbRun('UPDATE Posts SET shares_count = shares_count + 1 WHERE id = ?', [
    postId,
  ]);
  return getPostById(postId);
}
