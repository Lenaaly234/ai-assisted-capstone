import { useState } from "react";
import "./App.css";

function App() {
  const [tasks, setTasks] = useState([]);
  const [taskText, setTaskText] = useState("");
  const [priority, setPriority] = useState("Medium");
  const [filter, setFilter] = useState("All");
  const [error, setError] = useState("");

  function addTask(event) {
    event.preventDefault();

    const trimmedTask = taskText.trim();

    if (!trimmedTask) {
      setError("Please enter a task before adding it.");
      return;
    }

    setError("");

    const newTask = {
      id: Date.now(),
      text: trimmedTask,
      priority,
      completed: false,
    };

    setTasks([...tasks, newTask]);
    setTaskText("");
    setPriority("Medium");
  }

  function toggleTask(id) {
    setTasks(
      tasks.map((task) =>
        task.id === id
          ? { ...task, completed: !task.completed }
          : task
      )
    );
  }

  function deleteTask(id) {
    setTasks(tasks.filter((task) => task.id !== id));
  }

  const filteredTasks = tasks.filter((task) => {
    if (filter === "Active") {
      return !task.completed;
    }

    if (filter === "Completed") {
      return task.completed;
    }

    return true;
  });

  const completedCount = tasks.filter(
    (task) => task.completed
  ).length;

  const activeCount = tasks.length - completedCount;

  return (
    <main className="app">
      <section className="tracker">
        <header>
          <p className="eyebrow">STUDY ORGANIZER</p>

          <h1>Study Task Tracker</h1>

          <p className="subtitle">
            Organize your study tasks and keep track of your progress.
          </p>
        </header>

        <form className="task-form" onSubmit={addTask}>
          <div className="input-group">
            <label htmlFor="task">Task</label>

            <input
              id="task"
              type="text"
              value={taskText}
              onChange={(event) => {
                setTaskText(event.target.value);

                if (error) {
                  setError("");
                }
              }}
              placeholder="e.g. Review React hooks"
              aria-invalid={error ? "true" : "false"}
              aria-describedby={error ? "task-error" : undefined}
            />

            {error && (
              <p
                id="task-error"
                className="error-message"
                role="alert"
              >
                {error}
              </p>
            )}
          </div>

          <div className="input-group priority-group">
            <label htmlFor="priority">Priority</label>

            <select
              id="priority"
              value={priority}
              onChange={(event) =>
                setPriority(event.target.value)
              }
            >
              <option value="Low">Low</option>
              <option value="Medium">Medium</option>
              <option value="High">High</option>
            </select>
          </div>

          <button className="add-button" type="submit">
            Add Task
          </button>
        </form>

        <section className="stats" aria-label="Task statistics">
          <div>
            <strong>{tasks.length}</strong>
            <span>Total</span>
          </div>

          <div>
            <strong>{activeCount}</strong>
            <span>Active</span>
          </div>

          <div>
            <strong>{completedCount}</strong>
            <span>Completed</span>
          </div>
        </section>

        <nav className="filters" aria-label="Task filters">
          {["All", "Active", "Completed"].map((item) => (
            <button
              key={item}
              type="button"
              className={
                filter === item ? "active-filter" : ""
              }
              aria-pressed={filter === item}
              onClick={() => setFilter(item)}
            >
              {item}
            </button>
          ))}
        </nav>

        <section
          className="task-list"
          aria-label="Study tasks"
        >
          {filteredTasks.length === 0 ? (
            <div className="empty-state">
              <h2>No tasks here</h2>
              <p>Add a task or choose another filter.</p>
            </div>
          ) : (
            filteredTasks.map((task) => (
              <article
                key={task.id}
                className={`task-card ${
                  task.completed ? "completed-task" : ""
                }`}
              >
                <input
                  type="checkbox"
                  checked={task.completed}
                  onChange={() => toggleTask(task.id)}
                  aria-label={`Mark ${task.text} as ${
                    task.completed
                      ? "active"
                      : "completed"
                  }`}
                />

                <div className="task-details">
                  <h3>{task.text}</h3>

                  <span
                    className={`priority ${task.priority.toLowerCase()}`}
                  >
                    {task.priority}
                  </span>
                </div>

                <button
                  type="button"
                  className="delete-button"
                  onClick={() => deleteTask(task.id)}
                  aria-label={`Delete ${task.text}`}
                >
                  Delete
                </button>
              </article>
            ))
          )}
        </section>
      </section>
    </main>
  );
}

export default App;