import { useState, useEffect } from "react";
import { supabase } from "../supabaseClient";
import StatCard from "../components/StatCard";
import TaskItem from "../components/TaskItem";
import Profile from "./Profile";
import { ListTodo, CheckCircle2, Clock, Plus, LogOut, Home, User } from "lucide-react";

export default function Dashboard({ user }) {
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState("");
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState("");
  const [activeTab, setActiveTab] = useState("dashboard"); // "dashboard" | "profile"

  useEffect(() => {
    let channel;

    async function loadTasks() {
      const { data, error } = await supabase
        .from("tasks")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      if (error) setError("Unable to load tasks.");
      else setTasks(data);
      setLoading(false);
    }

    loadTasks();

    channel = supabase
      .channel("tasks-changes")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "tasks", filter: `user_id=eq.${user.id}` },
        (payload) => {
          setTasks((current) => {
            if (payload.eventType === "INSERT") return [payload.new, ...current];
            if (payload.eventType === "UPDATE")
              return current.map((t) => (t.id === payload.new.id ? payload.new : t));
            if (payload.eventType === "DELETE")
              return current.filter((t) => t.id !== payload.old.id);
            return current;
          });
        }
      )
      .subscribe();

    return () => supabase.removeChannel(channel);
  }, [user.id]);

  async function addTask() {
    if (!title.trim()) return;
    setAdding(true);
    setError("");
    const { error } = await supabase.functions.invoke("create-task", { body: { title: title.trim() } });
    if (error) setError(error.message);
    else setTitle("");
    setAdding(false);
  }

  async function toggleTask(taskId) {
    const { error } = await supabase.functions.invoke("toggle-task", { body: { taskId } });
    if (error) setError(error.message);
  }

  async function deleteTask(taskId) {
    const { error } = await supabase.functions.invoke("delete-task", { body: { taskId } });
    if (error) setError(error.message);
  }

  async function editTask(taskId, newTitle) {
  // Show the change instantly, don't wait for the network round-trip
  setTasks((current) =>
    current.map((t) => (t.id === taskId ? { ...t, title: newTitle } : t))
  );

  const { error } = await supabase.functions.invoke("edit-task", { body: { taskId, title: newTitle } });
  if (error) setError(error.message);
}

  const total = tasks.length;
  const completed = tasks.filter((t) => t.completed).length;
  const pending = total - completed;
  const stats = { total, completed, pending };

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="sidebar-header">
          <ListTodo size={20} />
          <span>Task Web App</span>
        </div>
        <nav className="sidebar-nav">
          <button
            className={activeTab === "dashboard" ? "sidebar-nav-item active" : "sidebar-nav-item"}
            onClick={() => setActiveTab("dashboard")}
          >
            <Home size={18} /> Dashboard
          </button>
          <button
            className={activeTab === "profile" ? "sidebar-nav-item active" : "sidebar-nav-item"}
            onClick={() => setActiveTab("profile")}
          >
            <User size={18} /> Profile
          </button>
          <button className="sidebar-nav-item" onClick={() => supabase.auth.signOut()}>
            <LogOut size={18} /> Logout
          </button>
        </nav>
      </aside>

      <div className="main-content">
        <header className="dashboard-topbar">
          <h2>Task Web App</h2>
          <button className="icon-btn" onClick={() => supabase.auth.signOut()} aria-label="Logout">
            <LogOut size={20} />
          </button>
        </header>

        {activeTab === "dashboard" ? (
          <>
            <section className="greeting">
              <h1>Hi, {user.email.split("@")[0]} 👋</h1>
              <p>Manage your tasks efficiently</p>
            </section>

            <section className="stats-row">
              <StatCard icon={ListTodo} count={total} label="Tasks" color="red" />
              <StatCard icon={CheckCircle2} count={completed} label="Completed" color="green" />
              <StatCard icon={Clock} count={pending} label="Pending" color="amber" />
            </section>

            <section className="add-task-row">
              <input
                type="text"
                placeholder="Enter task..."
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                disabled={adding}
                onKeyDown={(e) => e.key === "Enter" && addTask()}
              />
              <button className="btn-primary" onClick={addTask} disabled={adding}>
                <Plus size={16} /> {adding ? "Adding..." : "Add Task"}
              </button>
            </section>

            {error && <p className="error-message">{error}</p>}

            <section className="task-list">
              {loading && <p>Loading tasks...</p>}
              {!loading && tasks.length === 0 && (
                <p className="empty-state">No tasks yet. Add your first task above.</p>
              )}
              {tasks.map((task) => (
                <TaskItem key={task.id} task={task} onToggle={toggleTask} onDelete={deleteTask} onEdit={editTask} />
              ))}
            </section>
          </>
        ) : (
          <Profile user={user} stats={stats} />
        )}
      </div>

      <nav className="bottom-nav">
        <button
          className={activeTab === "dashboard" ? "bottom-nav-item active" : "bottom-nav-item"}
          onClick={() => setActiveTab("dashboard")}
        >
          <Home size={20} />
          <span>Home</span>
        </button>
        <button
          className={activeTab === "profile" ? "bottom-nav-item active" : "bottom-nav-item"}
          onClick={() => setActiveTab("profile")}
        >
          <User size={20} />
          <span>Profile</span>
        </button>
      </nav>
    </div>
  );
}