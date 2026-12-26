const API_BASE =
    import.meta.env.VITE_API_URL ||
    "http://localhost:4000/api/ai";

async function request(path, options = {}) {
    const response = await fetch(`${API_BASE}${path}`, {
        ...options,
        headers: {
            "Content-Type": "application/json",
            ...(options.headers || {})
        }
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
        throw new Error(
            data.message || `Request failed (${response.status})`
        );
    }

    return data;
}

export const generateWebsite = (prompt) =>
    request("/generate", {
        method: "POST",
        body: JSON.stringify({ prompt })
    });

export const getProjects = () =>
    request("/projects");

export const getProject = (id) =>
    request(`/projects/${id}`);

export const createProject = (project) =>
    request("/projects", {
        method: "POST",
        body: JSON.stringify(project)
    });

export const updateProject = (id, project) =>
    request(`/projects/${id}`, {
        method: "PUT",
        body: JSON.stringify(project)
    });

export const deleteProject = (id) =>
    request(`/projects/${id}`, {
        method: "DELETE"
    });