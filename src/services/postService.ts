import type { Comment, CreatePostPayload, Post } from '../types';
import { apiRequest, normalizeTimestamp } from './apiClient';

function normalizePost(post: Post): Post {
  return {
    ...post,
    id: String(post.id),
    authorId: String(post.authorId),
    circleId: post.circleId ? String(post.circleId) : undefined,
    createdAt: normalizeTimestamp(post.createdAt),
    updatedAt: post.updatedAt ? normalizeTimestamp(post.updatedAt) : undefined,
    likes: Array.isArray(post.likes) ? post.likes.map(String) : [],
    comments: Array.isArray(post.comments)
      ? post.comments.map((c) => ({
          ...c,
          id: String(c.id),
          postId: String(c.postId),
          authorId: String(c.authorId),
          createdAt: normalizeTimestamp(c.createdAt),
        }))
      : [],
  };
}

export const postService = {
  async getPosts(): Promise<Post[]> {
    const res = await apiRequest<{ posts: Post[] }>('/posts');
    return res.posts.map(normalizePost);
  },

  async createPost(_authorId: string, payload: CreatePostPayload): Promise<Post> {
    const res = await apiRequest<{ post: Post }>('/posts', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    return normalizePost(res.post);
  },

  async updatePost(
    postId: string,
    _authorId: string,
    content: string
  ): Promise<Post> {
    const res = await apiRequest<{ post: Post }>(`/posts/${postId}`, {
      method: 'PATCH',
      body: JSON.stringify({ content }),
    });
    return normalizePost(res.post);
  },

  async deletePost(postId: string, _authorId: string): Promise<void> {
    await apiRequest<void>(`/posts/${postId}`, { method: 'DELETE' });
  },

  async toggleLike(postId: string, _userId: string): Promise<Post> {
    const res = await apiRequest<{ post: Post }>(`/posts/${postId}/like`, {
      method: 'POST',
    });
    return normalizePost(res.post);
  },

  async addComment(
    postId: string,
    _authorId: string,
    content: string
  ): Promise<Comment> {
    const res = await apiRequest<{ comment: Comment }>(
      `/posts/${postId}/comments`,
      {
        method: 'POST',
        body: JSON.stringify({ content }),
      }
    );
    return {
      ...res.comment,
      id: String(res.comment.id),
      postId: String(res.comment.postId),
      authorId: String(res.comment.authorId),
      createdAt: normalizeTimestamp(res.comment.createdAt),
    };
  },

  async recordShare(postId: string): Promise<Post> {
    const res = await apiRequest<{ post: Post }>(`/posts/${postId}/share`, {
      method: 'POST',
    });
    return normalizePost(res.post);
  },
};
