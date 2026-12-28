const API_BASE_URL = (import.meta as any).env?.VITE_API_BASE_URL || 'https://clientdesk.onrender.com';

// Every project endpoint requires a signed-in user, so attach the stored token.
// If the server rejects it (missing or expired), clear the session and send the
// user back to the login page instead of leaving the dashboard half-broken.
async function apiFetch(path: string, options: RequestInit = {}, errorMessage: string) {
  const token = localStorage.getItem('authToken');
  const headers: Record<string, string> = {
    ...(options.body ? { 'Content-Type': 'application/json' } : {}),
    ...(options.headers as Record<string, string> | undefined),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };

  const response = await fetch(`${API_BASE_URL}${path}`, { ...options, headers });

  if (response.status === 401) {
    localStorage.removeItem('authToken');
    localStorage.removeItem('userData');
    window.location.assign('/login');
    throw new Error('Your session has expired. Please sign in again.');
  }
  if (response.status === 403) {
    throw new Error('You do not have permission to do this.');
  }
  if (!response.ok) throw new Error(errorMessage);
  return response.json();
}

export async function fetchProjects() {
  return apiFetch('/api/projects', {}, 'Failed to fetch projects');
}

export async function fetchProjectById(id: string) {
  return apiFetch(`/api/projects/${id}`, {}, 'Failed to fetch project');
}

export async function deleteProject(id: string) {
  return apiFetch(`/api/projects/${id}`, { method: 'DELETE' }, 'Failed to delete project');
}

// Project Notes API
export async function fetchProjectNotes(projectId: string) {
  return apiFetch(`/api/projects/${projectId}/notes`, {}, 'Failed to fetch project notes');
}

export async function addProjectNote(projectId: string, content: string) {
  return apiFetch(
    `/api/projects/${projectId}/notes`,
    { method: 'POST', body: JSON.stringify({ content }) },
    'Failed to add project note'
  );
}

// Project Timeline API
export async function fetchProjectTimeline(projectId: string) {
  return apiFetch(`/api/projects/${projectId}/timeline`, {}, 'Failed to fetch project timeline');
}

export async function addProjectTimelineItem(projectId: string, title: string, description?: string) {
  return apiFetch(
    `/api/projects/${projectId}/timeline`,
    { method: 'POST', body: JSON.stringify({ title, description }) },
    'Failed to add project timeline item'
  );
}

export async function updateProjectTimelineItem(projectId: string, taskId: string, status: string) {
  return apiFetch(
    `/api/projects/${projectId}/timeline/${taskId}`,
    { method: 'PUT', body: JSON.stringify({ status }) },
    'Failed to update project timeline item'
  );
}

export async function updateProjectStatus(projectId: string, status: string) {
  return apiFetch(
    `/api/projects/${projectId}/status`,
    { method: 'PUT', body: JSON.stringify({ status }) },
    'Failed to update project status'
  );
}
