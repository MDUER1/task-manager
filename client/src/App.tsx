import { FormEvent, useEffect, useRef, useState } from "react";
import { createTask, fetchHealth, fetchTasks, type HealthResponse, type Task } from "./api";
import "./styles.css";

const MAX_STARTUP_RETRIES = 5;
const STARTUP_RETRY_DELAY_MS = 1500;

const initialHealth: HealthResponse = {
  status: "checking",
  database: "checking",
};

export default function App() {
  const [health, setHealth] = useState<HealthResponse>(initialHealth);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState<Task["priority"]>("medium");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const retryTimeoutRef = useRef<number | null>(null);

  useEffect(() => {
    void loadDashboard();

    return () => {
      clearScheduledReload();
    };
  }, []);

  function clearScheduledReload() {
    if (retryTimeoutRef.current !== null) {
      window.clearTimeout(retryTimeoutRef.current);
      retryTimeoutRef.current = null;
    }
  }

  function scheduleReload(attempt: number) {
    clearScheduledReload();
    retryTimeoutRef.current = window.setTimeout(() => {
      void loadDashboard(attempt);
    }, STARTUP_RETRY_DELAY_MS);
  }

  async function loadDashboard(attempt = 0) {
    const [healthResult, taskResult] = await Promise.allSettled([fetchHealth(), fetchTasks()]);

    if (healthResult.status === "fulfilled") {
      setHealth(healthResult.value);
    }

    if (taskResult.status === "fulfilled") {
      setTasks(taskResult.value);
    }

    if (healthResult.status === "fulfilled" && taskResult.status === "fulfilled") {
      clearScheduledReload();
      setError(null);
      return;
    }

    const errors = [healthResult, taskResult]
      .filter((result): result is PromiseRejectedResult => result.status === "rejected")
      .map((result) => (result.reason instanceof Error ? result.reason.message : "Unable to load the application."));

    if (attempt < MAX_STARTUP_RETRIES) {
      setError(`Waiting for the API to finish starting. ${errors[0] ?? "Retrying shortly."}`);
      scheduleReload(attempt + 1);
      return;
    }

    clearScheduledReload();
    setError(errors[0] ?? "Unable to load the application.");
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!title.trim()) {
      setError("Task title is required.");
      return;
    }

    try {
      setIsSubmitting(true);
      const task = await createTask({
        title: title.trim(),
        description: description.trim() || undefined,
        priority,
      });

      setTasks((currentTasks) => [task, ...currentTasks]);
      setTitle("");
      setDescription("");
      setPriority("medium");
      setError(null);
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Unable to create the task.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="shell">
      <section className="hero">
        <div>
          <p className="eyebrow">Task Tracker</p>
          <h1>Three-tier starter app</h1>
          <p className="lede">
            The repo is now split into a browser client, a FastAPI server, and a PostgreSQL
            database so we can grow features without blurring responsibilities.
          </p>
        </div>
        <div className="status-grid">
          <article className="status-card">
            <span>API</span>
            <strong>{health.status}</strong>
          </article>
          <article className="status-card">
            <span>Database</span>
            <strong>{health.database}</strong>
          </article>
          <article className="status-card">
            <span>Tasks</span>
            <strong>{tasks.length}</strong>
          </article>
        </div>
      </section>

      <section className="content-grid">
        <article className="panel">
          <h2>Create a task</h2>
          <p className="panel-copy">
            This form flows through all three layers: React calls FastAPI, and FastAPI persists the
            task in Postgres.
          </p>

          <form className="task-form" onSubmit={handleSubmit}>
            <label>
              Title
              <input value={title} onChange={(event) => setTitle(event.target.value)} />
            </label>

            <label>
              Description
              <textarea
                rows={4}
                value={description}
                onChange={(event) => setDescription(event.target.value)}
              />
            </label>

            <label>
              Priority
              <select
                value={priority}
                onChange={(event) => setPriority(event.target.value as Task["priority"])}
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </label>

            <button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Saving..." : "Create task"}
            </button>
          </form>

          {error ? <p className="error-banner">{error}</p> : null}
        </article>

        <article className="panel">
          <h2>Current architecture</h2>
          <ul className="tier-list">
            <li>
              <strong>Client:</strong> React + Vite in <code>client/</code>
            </li>
            <li>
              <strong>Server:</strong> FastAPI routes, schemas, models, and db session code in{" "}
              <code>server/app/</code>
            </li>
            <li>
              <strong>Database:</strong> PostgreSQL service and bootstrap files in{" "}
              <code>database/</code>
            </li>
          </ul>
        </article>
      </section>

      <section className="panel">
        <div className="section-heading">
          <h2>Recent tasks</h2>
          <button type="button" className="ghost-button" onClick={() => void loadDashboard()}>
            Refresh
          </button>
        </div>

        <div className="task-list">
          {tasks.length === 0 ? (
            <p className="empty-state">No tasks yet. Create one to verify the full stack is wired.</p>
          ) : (
            tasks.map((task) => (
              <article className="task-card" key={task.id}>
                <div className="task-meta">
                  <span className={`pill pill-${task.priority}`}>{task.priority}</span>
                  <span className="pill pill-neutral">{task.status.replace("_", " ")}</span>
                </div>
                <h3>{task.title}</h3>
                <p>{task.description || "No description provided."}</p>
              </article>
            ))
          )}
        </div>
      </section>
    </main>
  );
}
