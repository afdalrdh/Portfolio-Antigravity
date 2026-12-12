const getApiBase = () => {
    if (import.meta.env.VITE_API_URL) return import.meta.env.VITE_API_URL + '/api';
    if (typeof window !== 'undefined' && !['localhost', '127.0.0.1'].includes(window.location.hostname)) return '/api';
    if (typeof window === 'undefined') return (globalThis.__API_ORIGIN__ || 'http://localhost:3001') + '/api';
    return 'http://localhost:3001/api';
};

export const API_BASE = getApiBase();

export async function api(path, options = {}) {
    const token = typeof localStorage !== 'undefined' ? localStorage.getItem('auth_token') : null;
    const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) };
    if (token) headers.Authorization = `Bearer ${token}`;

    const res = await fetch(`${API_BASE}${path}`, { credentials: 'include', ...options, headers });
    if (!res.ok) {
        const error = await res.json().catch(() => ({ error: res.statusText }));
        const err = new Error(error.error || `Request failed (${res.status})`);
        err.status = res.status;
        throw err;
    }
    return res.json();
}

const json = (method, body) => ({ method, body: JSON.stringify(body) });

export const publicApi = {
    getSite: () => api('/site'),
    getHome: () => api('/home'),
    getAbout: () => api('/about'),
    getCraft: () => api('/craft'),
    getProject: (slug) => api(`/projects/${encodeURIComponent(slug)}`),
    getAiChatSettings: () => api('/ai-chat/settings'),
};

export const adminApi = {
    overview: () => api('/admin/overview'),
    rebuild: () => api('/admin/rebuild', { method: 'POST' }),

    getSettings: () => api('/admin/settings'),
    updateSettings: (data) => api('/admin/settings', json('PUT', data)),

    getHome: () => api('/admin/home'),
    updateHome: (data) => api('/admin/home', json('PUT', data)),

    getAbout: () => api('/admin/about'),
    updateAbout: (data) => api('/admin/about', json('PUT', data)),

    getProjects: () => api('/admin/projects'),
    getProject: (id) => api(`/admin/projects/${id}`),
    createProject: (data) => api('/admin/projects', json('POST', data)),
    updateProject: (id, data) => api(`/admin/projects/${id}`, json('PUT', data)),
    deleteProject: (id) => api(`/admin/projects/${id}`, { method: 'DELETE' }),
    reorderProjects: (projectIds) => api('/admin/projects/reorder', json('POST', { projectIds })),

    getCraft: () => api('/admin/craft'),
    createCategory: (data) => api('/admin/craft/categories', json('POST', data)),
    updateCategory: (id, data) => api(`/admin/craft/categories/${id}`, json('PUT', data)),
    deleteCategory: (id) => api(`/admin/craft/categories/${id}`, { method: 'DELETE' }),
    reorderCategories: (ids) => api('/admin/craft/categories/reorder', json('POST', { ids })),
    createItem: (data) => api('/admin/craft/items', json('POST', data)),
    updateItem: (id, data) => api(`/admin/craft/items/${id}`, json('PUT', data)),
    deleteItem: (id) => api(`/admin/craft/items/${id}`, { method: 'DELETE' }),
    reorderItems: (ids) => api('/admin/craft/items/reorder', json('POST', { ids })),

    getAiChat: () => api('/admin/ai-chat'),
    updateAiChat: (data) => api('/admin/ai-chat', json('PUT', data)),
    getAiChatLogs: () => api('/admin/ai-chat/logs'),
    deleteAiChatSession: (sessionId) => api(`/admin/ai-chat/logs/session/${encodeURIComponent(sessionId)}`, { method: 'DELETE' }),
    deleteAiChatSessionsBulk: (sessionIds) => api('/admin/ai-chat/logs/sessions/bulk-delete', json('POST', { sessionIds })),
    deleteAiChatVisitorsBulk: (ids) => api('/admin/ai-chat/logs/visitors/bulk-delete', json('POST', { ids })),
};
