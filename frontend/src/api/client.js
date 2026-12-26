const BASE_URL = (import.meta.env.VITE_API_URL || 'http://localhost:4000').replace(/\/+$/, '');
const TOKEN_KEY = 'orbit.token';

export const tokenStore = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (token) => localStorage.setItem(TOKEN_KEY, token),
  clear: () => localStorage.removeItem(TOKEN_KEY),
};

/** Turns an API path such as /api/posts/1/image into a full URL. */
export const assetUrl = (path) => `${BASE_URL}${path}`;

async function request(path, { method = 'GET', body, signal } = {}) {
  const headers = {};
  const token = tokenStore.get();
  if (token) headers.Authorization = `Bearer ${token}`;

  // FormData sets its own multipart header; everything else is sent as JSON.
  const isForm = body instanceof FormData;
  if (body && !isForm) headers['Content-Type'] = 'application/json';

  let response;
  try {
    response = await fetch(`${BASE_URL}/api${path}`, {
      method,
      headers,
      signal,
      body: body && !isForm ? JSON.stringify(body) : body,
    });
  } catch (error) {
    if (error.name === 'AbortError') throw error;
    throw new Error('Could not reach the server. Check your connection and try again.');
  }

  const data = response.status === 204 ? null : await response.json().catch(() => null);
  if (!response.ok) {
    const error = new Error(data?.message || 'Something went wrong. Please try again.');
    error.status = response.status;
    // Lets AuthContext log out as soon as a session expires.
    if (response.status === 401 && token) window.dispatchEvent(new Event('session-expired'));
    throw error;
  }
  return data;
}

export const api = {
  signup: (body) => request('/auth/signup', { method: 'POST', body }),
  login: (body) => request('/auth/login', { method: 'POST', body }),
  me: () => request('/auth/me'),

  listPosts: ({ signal, ...params }) => {
    const present = Object.entries(params).filter(([, value]) => value);
    return request(`/posts?${new URLSearchParams(present)}`, { signal });
  },
  createPost: ({ text, image }) => {
    const form = new FormData();
    if (text) form.set('text', text);
    if (image) {
      form.set('width', image.width);
      form.set('height', image.height);
      form.set('image', image.file);
    }
    return request('/posts', { method: 'POST', body: form });
  },
  deletePost: (id) => request(`/posts/${id}`, { method: 'DELETE' }),
  setLike: (id, liked) => request(`/posts/${id}/like`, { method: liked ? 'PUT' : 'DELETE' }),
  listLikes: (id) => request(`/posts/${id}/likes`),
  listComments: (id, offset = 0) => request(`/posts/${id}/comments?offset=${offset}`),
  addComment: (id, text) => request(`/posts/${id}/comments`, { method: 'POST', body: { text } }),
};
