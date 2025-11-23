import { useState, useEffect, useRef } from "react";
import Calendar from "react-calendar";
import "react-calendar/dist/Calendar.css";
import "./index.css";

function App() {
  const [tasks, setTasks] = useState({});
  const [newTask, setNewTask] = useState("");
  const [notes, setNotes] = useState({});
  const [selectedTask, setSelectedTask] = useState(null);
  const [showCreateMenu, setShowCreateMenu] = useState(false);
  const [showSidebar, setShowSidebar] = useState(true);

  const today = new Date();
  const [currentDate, setCurrentDate] = useState(today);
  const selectedDateStr = currentDate.toISOString().split("T")[0];

  // Get week dates (Sunday to Saturday)
  const getWeekDates = () => {
    const week = [];
    const startOfWeek = new Date(currentDate);
    const day = startOfWeek.getDay();
    const diff = startOfWeek.getDate() - day;
    startOfWeek.setDate(diff);
    
    for (let i = 0; i < 7; i++) {
      const date = new Date(startOfWeek);
      date.setDate(startOfWeek.getDate() + i);
      week.push(date);
    }
    return week;
  };

  const weekDates = getWeekDates();

  // ➕ Add Task
  const addTask = (date, taskName) => {
    if (!taskName || taskName.trim() === "") return;
    const dateStr = date.toISOString().split("T")[0];
    const dateTasks = tasks[dateStr] || [];
    const updatedTasks = {
      ...tasks,
      [dateStr]: [...dateTasks, { name: taskName, status: "not-started", type: "task" }],
    };
    setTasks(updatedTasks);
    setNewTask("");
    setShowCreateMenu(false);
  };

  // 🗑 Delete Task
  const deleteTask = (dateStr, index) => {
    const updatedTasks = { ...tasks };
    updatedTasks[dateStr] = updatedTasks[dateStr].filter((_, i) => i !== index);
    setTasks(updatedTasks);
  };

  // ⏩ Date Navigation
  const changeWeek = (days) => {
    const newDate = new Date(currentDate);
    newDate.setDate(newDate.getDate() + days);
    setCurrentDate(newDate);
  };

  const goToToday = () => {
    setCurrentDate(today);
  };

  const monthYear = currentDate.toLocaleString("default", {
    month: "long",
    year: "numeric",
  });

  // Get events for a specific date
  const getEventsForDate = (date) => {
    const dateStr = date.toISOString().split("T")[0];
    return tasks[dateStr] || [];
  };

  const isToday = (date) => {
    return date.toDateString() === today.toDateString();
  };

  const isSelected = (date) => {
    return date.toDateString() === currentDate.toDateString();
  };

  // Close create menu when clicking outside
  const createMenuRef = useRef(null);
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (createMenuRef.current && !createMenuRef.current.contains(event.target)) {
        setShowCreateMenu(false);
      }
    };

    if (showCreateMenu) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [showCreateMenu]);

  return (
    <div className="google-calendar-app">
      {/* Top Header Bar */}
      <header className="calendar-header">
        <div className="header-left">
          <button className="menu-icon" onClick={() => setShowSidebar(!showSidebar)}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
              <path d="M3 18h18v-2H3v2zm0-5h18v-2H3v2zm0-7v2h18V6H3z"/>
            </svg>
          </button>
          <div className="calendar-logo">
            <div className="logo-icon">📅</div>
            <span className="logo-text">Calendar</span>
          </div>
          <div className="date-navigation">
            <button className="today-btn" onClick={goToToday}>Today</button>
            <button className="nav-arrow" onClick={() => changeWeek(-7)}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                <path d="M15.41 7.41L14 6l-6 6 6 6 1.41-1.41L10.83 12z"/>
              </svg>
            </button>
            <button className="nav-arrow" onClick={() => changeWeek(7)}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                <path d="M10 6L8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z"/>
              </svg>
            </button>
            <span className="current-month">{monthYear}</span>
          </div>
        </div>
      </header>

      <div className="calendar-main">
        {/* Left Sidebar */}
        <aside className={`calendar-sidebar ${showSidebar ? "show" : "hide"}`}>
          <div className="create-dropdown-wrapper" ref={createMenuRef}>
            <button className="create-btn" onClick={() => setShowCreateMenu(!showCreateMenu)}>
              <span>+ Create</span>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                <path d="M7 10l5 5 5-5z"/>
              </svg>
            </button>
            {showCreateMenu && (
              <div className="create-dropdown-menu">
                <div onClick={() => {
                  const taskName = prompt("Enter task name:");
                  if (taskName) {
                    addTask(currentDate, taskName);
                  }
                }}>🧾 Task</div>
                <div onClick={() => {
                  const noteContent = prompt("Enter note:");
                  if (noteContent) {
                    const dateStr = currentDate.toISOString().split("T")[0];
                    const dateTasks = tasks[dateStr] || [];
                    const updatedTasks = {
                      ...tasks,
                      [dateStr]: [...dateTasks, { name: noteContent, type: "note" }],
                    };
                    setTasks(updatedTasks);
                    setShowCreateMenu(false);
                  }
                }}>📝 Note</div>
                <div onClick={() => {
                  const meetingName = prompt("Enter meeting name:");
                  if (meetingName) {
                    const dateStr = currentDate.toISOString().split("T")[0];
                    const dateTasks = tasks[dateStr] || [];
                    const updatedTasks = {
                      ...tasks,
                      [dateStr]: [...dateTasks, { name: meetingName, type: "meeting", status: "scheduled" }],
                    };
                    setTasks(updatedTasks);
                    setShowCreateMenu(false);
                  }
                }}>📅 Schedule Meeting</div>
              </div>
            )}
          </div>

          {showSidebar && (
            <>
              <div className="mini-calendar-wrapper">
                <Calendar
                  value={currentDate}
                  onClickDay={(date) => setCurrentDate(date)}
                  tileClassName={({ date }) => {
                    if (isToday(date)) return "today-highlight";
                    if (isSelected(date)) return "selected-day";
                    return "";
                  }}
                />
              </div>
            </>
          )}
        </aside>

        {/* Main Calendar Grid */}
        <main className="calendar-grid-container">
          <div className="calendar-week-view">
            <div className="week-grid">
              <div className="week-header">
                {weekDates.map((date, idx) => (
                  <div 
                    key={idx} 
                    className={`day-header ${isToday(date) ? "today" : ""} ${isSelected(date) ? "selected-day-header" : ""}`}
                    onClick={() => setCurrentDate(date)}
                    style={{ cursor: 'pointer' }}
                  >
                    <div className="day-name">{date.toLocaleDateString("en-US", { weekday: "short" }).toUpperCase()}</div>
                    <div className={`day-number ${isToday(date) ? "today-circle" : ""} ${isSelected(date) ? "selected" : ""}`}>
                      {date.getDate()}
                    </div>
                  </div>
                ))}
              </div>
              <div className="tasks-list-container">
                <div className="selected-day-info">
                  <h2 className="selected-day-title">
                    {isToday(currentDate) ? "Today" : currentDate.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}
                  </h2>
                  <div className="tasks-list">
                    {getEventsForDate(currentDate).length === 0 ? (
                      <div className="no-tasks-message">
                        <p>No tasks or meetings scheduled for this day.</p>
                        <p className="hint">Click on a day above or use the "+ Create" button to add items.</p>
                      </div>
                    ) : (
                      getEventsForDate(currentDate).map((event, idx) => {
                        const getTypeIcon = () => {
                          if (event.type === "note") return "📝";
                          if (event.type === "meeting") return "📅";
                          return "🧾";
                        };
                        
                        return (
                          <div
                            key={idx}
                            className={`task-item ${event.type || "task"}`}
                            onClick={() => {
                              if (window.confirm(`Delete "${event.name}"?`)) {
                                deleteTask(currentDate.toISOString().split("T")[0], idx);
                              }
                            }}
                          >
                            <div className="task-content">
                              <div className="task-header-row">
                                <span className="task-type-icon">{getTypeIcon()}</span>
                                <div className="task-name">{event.name}</div>
                              </div>
                              {event.time && (
                                <div className="task-time">{event.time}</div>
                              )}
                              {event.status && (
                                <div className={`task-status ${event.status}`}>
                                  {event.status === "completed" ? "✅ Completed" : 
                                   event.status === "in-progress" ? "🔄 In Progress" : 
                                   event.status === "scheduled" ? "📅 Scheduled" :
                                   "⏳ Not Started"}
                                </div>
                              )}
                            </div>
                            <button className="delete-task-btn" onClick={(e) => {
                              e.stopPropagation();
                              if (window.confirm(`Delete "${event.name}"?`)) {
                                deleteTask(currentDate.toISOString().split("T")[0], idx);
                              }
                            }}>
                              ×
                            </button>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

export default App;
