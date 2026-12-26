import { useCallback, useEffect, useMemo, useState } from "react";

import {
    Sparkles,
    Plus,
    LayoutDashboard,
    FolderKanban,
    Settings2,
    Search,
    Download,
    Save,
    Eye,
    Code2,
    Trash2,
    Monitor,
    Tablet,
    Smartphone,
    Menu,
    X,
    WandSparkles,
    Clock3,
    CheckCircle2,
    AlertCircle,
    LoaderCircle,
    ChevronRight,
    Globe2,
    Copy,
    RefreshCw
} from "lucide-react";

import {
    generateWebsite,
    getProjects,
    getProject,
    createProject,
    updateProject,
    deleteProject
} from "./api.js";

const starterPrompt =
    "Create a modern personal portfolio website for a frontend developer. Include a dark hero section, navigation, about me, skills, selected projects, testimonials and a contact section. Use a premium visual style, responsive layout and smooth hover effects.";

function App() {
    const [prompt, setPrompt] = useState("");
    const [projectName, setProjectName] = useState("Untitled website");
    const [html, setHtml] = useState("");
    const [projectId, setProjectId] = useState(null);
    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);
    const [activeTab, setActiveTab] = useState("preview");
    const [device, setDevice] = useState("desktop");
    const [search, setSearch] = useState("");
    const [notice, setNotice] = useState(null);
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [showDelete, setShowDelete] = useState(null);
    const [lastSaved, setLastSaved] = useState("");

    const notify = useCallback((message, type = "success") => {
        setNotice({ message, type });
        window.setTimeout(() => setNotice(null), 3500);
    }, []);

    const refreshProjects = useCallback(async () => {
        try {
            setProjects(await getProjects());
        } catch (error) {
            notify(error.message, "error");
        }
    }, [notify]);

    useEffect(() => {
        refreshProjects();
    }, [refreshProjects]);

    const filteredProjects = useMemo(() => {
        return projects.filter((item) =>
            item.project_name.toLowerCase().includes(search.toLowerCase())
        );
    }, [projects, search]);

    const handleGenerate = async () => {
        if (!prompt.trim()) {
            return notify("Describe the website you want to create.", "error");
        }

        setLoading(true);

        try {
            const result = await generateWebsite(prompt.trim());

            setHtml(result.html);
            setProjectId(null);

            setProjectName(
                prompt.trim().split(" ").slice(0, 6).join(" ").slice(0, 45)
            );

            setActiveTab("preview");
            setLastSaved("");

            notify("Your website is ready to preview.");

        } catch (error) {
            notify(error.message, "error");

        } finally {
            setLoading(false);
        }
    };

    const handleSave = async () => {
        if (!html) {
            return notify("Generate a website before saving.", "error");
        }

        if (!projectName.trim()) {
            return notify("Enter a project name.", "error");
        }

        setSaving(true);

        try {
            if (projectId) {
                await updateProject(projectId, {
                    project_name: projectName,
                    prompt,
                    html_code: html
                });

                notify("Project updated successfully.");

            } else {
                const result = await createProject({
                    project_name: projectName,
                    prompt,
                    html_code: html
                });

                setProjectId(result.projectId);

                notify("Project saved successfully.");
            }

            setLastSaved(new Date().toLocaleTimeString());

            await refreshProjects();

        } catch (error) {
            notify(error.message, "error");

        } finally {
            setSaving(false);
        }
    };

    const openProject = async (id) => {
        try {
            const project = await getProject(id);

            setProjectId(project.id);
            setProjectName(project.project_name);
            setPrompt(project.prompt || "");
            setHtml(project.html_code || "");
            setActiveTab("preview");
            setSidebarOpen(false);

            setLastSaved(
                new Date(project.updated_at).toLocaleString()
            );

            notify("Project opened.");

        } catch (error) {
            notify(error.message, "error");
        }
    };

    const newProject = () => {
        setProjectId(null);
        setProjectName("Untitled website");
        setPrompt("");
        setHtml("");
        setActiveTab("preview");
        setLastSaved("");
        setSidebarOpen(false);
    };

    const handleDelete = async (id) => {
        try {
            await deleteProject(id);

            if (projectId === id) {
                newProject();
            }

            await refreshProjects();

            setShowDelete(null);

            notify("Project deleted.");

        } catch (error) {
            notify(error.message, "error");
        }
    };

    const downloadHtml = () => {
        if (!html) {
            return notify("There is no website to download yet.", "error");
        }

        const blob = new Blob(
            [html],
            { type: "text/html;charset=utf-8" }
        );

        const url = URL.createObjectURL(blob);

        const anchor = document.createElement("a");

        anchor.href = url;

        anchor.download =
            `${projectName.trim().replace(/[^a-z0-9-_]+/gi, "-").toLowerCase() || "website"}.html`;

        document.body.appendChild(anchor);

        anchor.click();

        anchor.remove();

        URL.revokeObjectURL(url);

        notify("HTML file downloaded.");
    };

    const copyCode = async () => {
        try {
            await navigator.clipboard.writeText(html);

            notify("HTML copied to clipboard.");

        } catch {
            notify("Clipboard access was not available.", "error");
        }
    };

    const useExample = () => {
        setPrompt(starterPrompt);
    };

    return (
        <div className="app-shell">

            {sidebarOpen && (
                <button
                    className="mobile-backdrop"
                    aria-label="Close menu"
                    onClick={() => setSidebarOpen(false)}
                />
            )}

            <aside className={`sidebar ${sidebarOpen ? "sidebar-open" : ""}`}>

                <div className="brand-row">
                    <div className="brand-mark">
                        <Sparkles size={19} />
                    </div>

                    <span className="brand-name">
                        web<span>ai</span>
                    </span>

                    <button
                        className="icon-button sidebar-close"
                        onClick={() => setSidebarOpen(false)}
                        aria-label="Close sidebar"
                    >
                        <X size={19} />
                    </button>
                </div>

                <button
                    className="create-button"
                    onClick={newProject}
                >
                    <Plus size={17} />
                    Create new website
                </button>

                <div className="side-label">WORKSPACE</div>

                <button className="side-link selected">
                    <LayoutDashboard size={17} />
                    Overview
                </button>

                <button
                    className="side-link"
                    onClick={() =>
                        document.getElementById("projects-section")
                            ?.scrollIntoView({ behavior: "smooth" })
                    }
                >
                    <FolderKanban size={17} />
                    My projects
                    <span className="count-pill">
                        {projects.length}
                    </span>
                </button>

                <div className="side-divider" />

                <div className="project-heading">
                    <span className="side-label">
                        RECENT PROJECTS
                    </span>

                    <button
                        className="tiny-icon"
                        onClick={refreshProjects}
                        aria-label="Refresh projects"
                    >
                        <RefreshCw size={14} />
                    </button>
                </div>

                <div className="sidebar-projects">
                    {projects.slice(0, 7).map((project) => (
                        <button
                            key={project.id}
                            className={`side-project ${
                                projectId === project.id ? "current" : ""
                            }`}
                            onClick={() => openProject(project.id)}
                        >
                            <span className="project-dot" />

                            <span className="side-project-name">
                                {project.project_name}
                            </span>
                        </button>
                    ))}

                    {projects.length === 0 && (
                        <p className="no-projects">
                            Your saved projects will appear here.
                        </p>
                    )}
                </div>

                <div className="sidebar-bottom">
                    <div className="plan-card">
                        <div className="plan-icon">
                            <WandSparkles size={17} />
                        </div>

                        <div>
                            <strong>AI workspace</strong>
                            <span>Powered by Gemini</span>
                        </div>

                        <span className="online-dot" />
                    </div>

                    <div className="profile-row">
                        <div className="avatar">W</div>

                        <div className="profile-copy">
                            <strong>My workspace</strong>
                            <span>Personal account</span>
                        </div>

                        <Settings2
                            size={17}
                            className="profile-settings"
                        />
                    </div>
                </div>

            </aside>

            <main className="main-area">

                <header className="topbar">

                    <div className="topbar-left">

                        <button
                            className="icon-button menu-button"
                            onClick={() => setSidebarOpen(true)}
                            aria-label="Open menu"
                        >
                            <Menu size={20} />
                        </button>

                        <div className="breadcrumb">
                            Workspace
                            <ChevronRight size={14} />
                            <strong>Website builder</strong>
                        </div>

                    </div>

                    <div className="topbar-right">

                        <span className="connection-status">
                            <span />
                               Powered by Gemini
                        </span>

                        <div className="top-avatar">W</div>

                    </div>

                </header>

                <div className="page-content">

                    <section className="welcome-row">

                        <div>
                            <div className="eyebrow">
                                <span className="eyebrow-line" />
                                YOUR CREATIVE WORKSPACE
                            </div>

                            <h1>
                                Bring your ideas <span>to life.</span>
                            </h1>

                            <p>
                                Describe your vision. Let AI build the first
                                version of your website.
                            </p>
                        </div>

                        <div className="welcome-art">
                            <div className="art-orbit orbit-one" />
                            <div className="art-orbit orbit-two" />

                            <div className="art-core">
                                <Sparkles size={29} />
                            </div>

                            <span className="art-star star-a">✦</span>
                            <span className="art-star star-b">✧</span>
                        </div>

                    </section>

                    <section className="generator-card">

                        <div className="generator-top">

                            <div className="section-icon">
                                <WandSparkles size={19} />
                            </div>

                            <div>
                                <h2>What would you like to create?</h2>
                                <p>
                                    Tell us about your website and Gemini
                                    will bring it to life.
                                </p>
                            </div>

                            <span className="ai-badge">
                                <span />
                                AI GENERATOR
                            </span>

                        </div>

                        <label
                            className="field-label"
                            htmlFor="project-name"
                        >
                            PROJECT NAME
                        </label>

                        <input
                            id="project-name"
                            className="name-input"
                            value={projectName}
                            onChange={(event) =>
                                setProjectName(event.target.value)
                            }
                            maxLength={150}
                            placeholder="Give your project a name"
                        />

                        <label
                            className="field-label prompt-label"
                            htmlFor="website-prompt"
                        >
                            YOUR WEBSITE DESCRIPTION
                        </label>

                        <div className="prompt-wrap">

                            <textarea
                                id="website-prompt"
                                value={prompt}
                                onChange={(event) =>
                                    setPrompt(event.target.value)
                                }
                                maxLength={5000}
                                placeholder="For example: Build a clean and modern portfolio website for a product designer. Use a warm neutral palette, bold typography, a project gallery and a contact section..."
                            />

                            <div className="prompt-footer">

                                <button
                                    className="example-button"
                                    onClick={useExample}
                                >
                                    <Sparkles size={14} />
                                    Try an example
                                </button>

                                <span>{prompt.length}/5000</span>

                            </div>

                        </div>

                        <div className="generator-actions">

                            <span className="generation-note">
                                <Sparkles size={14} />
                                AI-generated HTML and CSS
                            </span>

                            <button
                                className="generate-button"
                                onClick={handleGenerate}
                                disabled={loading || !prompt.trim()}
                            >
                                {loading
                                    ? <LoaderCircle className="spin" size={17} />
                                    : <Sparkles size={17} />
                                }

                                {loading
                                    ? "Creating your website..."
                                    : "Generate website"
                                }

                                <span>→</span>
                            </button>

                        </div>

                    </section>

                    <section className="editor-card">

                        <div className="editor-toolbar">

                            <div className="editor-title">

                                <div className="browser-icon">
                                    <Globe2 size={17} />
                                </div>

                                <div>
                                    <strong>
                                        {projectName || "Website preview"}
                                    </strong>

                                    <span>
                                        {projectId
                                            ? `Saved project #${projectId}`
                                            : "Preview workspace"
                                        }
                                    </span>
                                </div>

                            </div>

                            <div className="editor-actions">

                                <div className="tab-switch">

                                    <button
                                        className={
                                            activeTab === "preview"
                                                ? "active"
                                                : ""
                                        }
                                        onClick={() => setActiveTab("preview")}
                                    >
                                        <Eye size={15} />
                                        Preview
                                    </button>

                                    <button
                                        className={
                                            activeTab === "code"
                                                ? "active"
                                                : ""
                                        }
                                        onClick={() => setActiveTab("code")}
                                    >
                                        <Code2 size={15} />
                                        HTML
                                    </button>

                                </div>

                                <div className="device-switch">

                                    <button
                                        className={
                                            device === "desktop"
                                                ? "active"
                                                : ""
                                        }
                                        onClick={() => setDevice("desktop")}
                                        aria-label="Desktop preview"
                                    >
                                        <Monitor size={16} />
                                    </button>

                                    <button
                                        className={
                                            device === "tablet"
                                                ? "active"
                                                : ""
                                        }
                                        onClick={() => setDevice("tablet")}
                                        aria-label="Tablet preview"
                                    >
                                        <Tablet size={16} />
                                    </button>

                                    <button
                                        className={
                                            device === "mobile"
                                                ? "active"
                                                : ""
                                        }
                                        onClick={() => setDevice("mobile")}
                                        aria-label="Mobile preview"
                                    >
                                        <Smartphone size={16} />
                                    </button>

                                </div>

                            </div>

                        </div>

                        <div
                            className={`editor-body ${
                                activeTab === "code" ? "code-mode" : ""
                            }`}
                        >

                            {!html ? (

                                <div className="empty-state">

                                    <div className="empty-illustration">
                                        <div className="empty-window">
                                            <div />
                                            <div />
                                            <div />
                                        </div>

                                        <Sparkles
                                            className="empty-spark"
                                            size={25}
                                        />
                                    </div>

                                    <h3>Your canvas is waiting</h3>

                                    <p>
                                        Your generated website will appear here.
                                        <br />
                                        Start with a description above.
                                    </p>

                                    <button onClick={useExample}>
                                        Use a sample prompt
                                        <ChevronRight size={15} />
                                    </button>

                                </div>

                            ) : activeTab === "preview" ? (

                                <div className={`preview-stage device-${device}`}>

                                    <iframe
                                        title="Generated website preview"
                                        srcDoc={html}
                                        sandbox="allow-scripts"
                                        referrerPolicy="no-referrer"
                                    />

                                </div>

                            ) : (

                                <div className="code-panel">

                                    <div className="code-panel-top">

                                        <span>
                                            <span className="code-dot" />
                                            index.html
                                        </span>

                                        <button onClick={copyCode}>
                                            <Copy size={14} />
                                            Copy code
                                        </button>

                                    </div>

                                    <textarea
                                        spellCheck="false"
                                        value={html}
                                        onChange={(event) =>
                                            setHtml(event.target.value)
                                        }
                                        aria-label="Edit generated HTML"
                                    />

                                </div>

                            )}

                        </div>

                        <div className="editor-footer">

                            <div className="footer-status">

                                <span
                                    className={
                                        html
                                            ? "status-dot ready"
                                            : "status-dot"
                                    }
                                />

                                {html
                                    ? "Preview ready"
                                    : "Waiting for generation"
                                }

                                {lastSaved && (
                                    <span className="saved-time">
                                        <Clock3 size={13} />
                                        Saved {lastSaved}
                                    </span>
                                )}

                            </div>

                            <div className="footer-actions">

                                <button
                                    className="outline-button"
                                    onClick={downloadHtml}
                                    disabled={!html}
                                >
                                    <Download size={15} />
                                    Export HTML
                                </button>

                                <button
                                    className="save-button"
                                    onClick={handleSave}
                                    disabled={!html || saving}
                                >
                                    {saving
                                        ? <LoaderCircle className="spin" size={15} />
                                        : <Save size={15} />
                                    }

                                    {saving
                                        ? "Saving..."
                                        : projectId
                                            ? "Update project"
                                            : "Save project"
                                    }
                                </button>

                            </div>

                        </div>

                    </section>

                    <section
                        className="projects-section"
                        id="projects-section"
                    >

                        <div className="projects-heading">

                            <div>
                                <div className="eyebrow">YOUR WORK</div>

                                <h2>
                                    Recent projects
                                    <span>{projects.length}</span>
                                </h2>
                            </div>

                            <div className="project-search">
                                <Search size={16} />

                                <input
                                    value={search}
                                    onChange={(event) =>
                                        setSearch(event.target.value)
                                    }
                                    placeholder="Search projects"
                                />
                            </div>

                        </div>

                        {filteredProjects.length ? (

                            <div className="project-grid">

                                {filteredProjects.slice(0, 6).map(
                                    (project, index) => (

                                        <article
                                            className="project-card"
                                            key={project.id}
                                        >

                                            <button
                                                className="project-card-main"
                                                onClick={() =>
                                                    openProject(project.id)
                                                }
                                            >

                                                <div
                                                    className={`project-thumb thumb-${index % 4}`}
                                                >
                                                    <div className="thumb-browser">
                                                        <span />
                                                        <span />
                                                        <span />
                                                    </div>

                                                    <div className="thumb-content">
                                                        <i />
                                                        <i />
                                                        <i />
                                                    </div>

                                                    <div className="thumb-shape" />
                                                </div>

                                                <div className="project-card-info">

                                                    <div>
                                                        <h3>
                                                            {project.project_name}
                                                        </h3>

                                                        <p>
                                                            <Clock3 size={12} />

                                                            {new Date(
                                                                project.updated_at ||
                                                                project.created_at
                                                            ).toLocaleDateString()}
                                                        </p>
                                                    </div>

                                                    <ChevronRight size={17} />

                                                </div>

                                            </button>

                                            <button
                                                className="delete-project"
                                                aria-label={`Delete ${project.project_name}`}
                                                onClick={() =>
                                                    setShowDelete(project.id)
                                                }
                                            >
                                                <Trash2 size={15} />
                                            </button>

                                        </article>

                                    )
                                )}

                            </div>

                        ) : (

                            <div className="projects-empty">
                                <FolderKanban size={23} />

                                <span>
                                    {search
                                        ? "No projects match your search."
                                        : "No saved projects yet. Generate a website and save it to see it here."
                                    }
                                </span>
                            </div>

                        )}

                    </section>

                    <footer className="page-footer">
                        <span>Made for ideas worth building.</span>

                        <span>
                            <span className="footer-gemini-dot" />
                            Powered by Gemini
                        </span>
                    </footer>

                </div>

            </main>

            {notice && (
                <div className={`toast ${notice.type}`}>

                    <span>
                        {notice.type === "error"
                            ? <AlertCircle size={18} />
                            : <CheckCircle2 size={18} />
                        }
                    </span>

                    {notice.message}

                    <button
                        onClick={() => setNotice(null)}
                        aria-label="Dismiss"
                    >
                        <X size={15} />
                    </button>

                </div>
            )}

            {showDelete !== null && (
                <div className="modal-backdrop">

                    <div className="confirm-modal">

                        <div className="modal-icon">
                            <Trash2 size={20} />
                        </div>

                        <h3>Delete this project?</h3>

                        <p>
                            This project will be permanently removed from
                            your database.
                        </p>

                        <div>
                            <button
                                className="outline-button"
                                onClick={() => setShowDelete(null)}
                            >
                                Cancel
                            </button>

                            <button
                                className="danger-button"
                                onClick={() => handleDelete(showDelete)}
                            >
                                Delete project
                            </button>
                        </div>

                    </div>

                </div>
            )}

        </div>
    );
}

export default App;