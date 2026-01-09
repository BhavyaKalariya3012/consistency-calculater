import { useNavigate } from 'react-router-dom'

const motivationalQuotes = [
  "💪 Every rep counts. Every day matters.",
  "🔥 Discipline is choosing between what you want now and what you want most.",
  "⚡ The only bad workout is the one that didn't happen.",
  "🏆 Champions are made when no one is watching.",
  "💯 Consistency beats intensity. Show up every day.",
  "🎯 Small daily improvements lead to stunning results.",
  "🚀 Your body can do it. It's your mind you need to convince.",
]

function Home({ tasks, setTasks }) {
  const navigate = useNavigate()
  
  // Get current month info
  const now = new Date()
  const currentYear = now.getFullYear()
  const currentMonth = now.getMonth()
  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate()
  const monthName = now.toLocaleString('default', { month: 'long' })
  const currentDay = now.getDate()
  
  // Generate array of days
  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1)

  // Random motivational quote
  const quote = motivationalQuotes[Math.floor(Math.random() * motivationalQuotes.length)]

  const addTask = (taskName) => {
    if (taskName.trim() === '') return
    
    const newTask = {
      id: Date.now(),
      name: taskName.trim(),
      completedDays: Array(daysInMonth).fill(false)
    }
    
    setTasks([...tasks, newTask])
  }

  const toggleDay = (taskId, dayIndex) => {
    setTasks(tasks.map(task => {
      if (task.id === taskId) {
        const newCompletedDays = [...task.completedDays]
        newCompletedDays[dayIndex] = !newCompletedDays[dayIndex]
        return { ...task, completedDays: newCompletedDays }
      }
      return task
    }))
  }

  const deleteTask = (taskId) => {
    setTasks(tasks.filter(task => task.id !== taskId))
  }

  const calculateConsistency = (completedDays) => {
    const completed = completedDays.filter(day => day).length
    return Math.round((completed / daysInMonth) * 100)
  }

  // Calculate total stats
  const totalTasks = tasks.length

  const handleAddTask = (e) => {
    e.preventDefault()
    const input = e.target.elements.taskName
    addTask(input.value)
    input.value = ''
  }

  return (
    <div className="app">
      <p className="subtitle">Track • Improve • Conquer</p>
      <h1>CONSISTENCY <span className="highlight">CALCULATOR</span></h1>
      <h2>{monthName} {currentYear}</h2>
      
      <p className="motivation-quote">{quote}</p>

      {/* Stats Bar */}
      {tasks.length > 0 && (
        <div className="stats-bar">
          <div className="stat-item">
            <div className="stat-number">{totalTasks}</div>
            <div className="stat-label">Active Goals</div>
          </div>
          <div className="stat-item">
            <div className="stat-number">{currentDay}</div>
            <div className="stat-label">Today's Date</div>
          </div>
          <div className="stat-item">
            <div className="stat-number">{daysInMonth - currentDay}</div>
            <div className="stat-label">Days Remaining</div>
          </div>
        </div>
      )}
      
      {/* Add Task Section */}
      <form className="add-task-section" onSubmit={handleAddTask}>
        <input
          type="text"
          name="taskName"
          placeholder="Add your fitness goal..."
          className="task-input"
        />
        <button type="submit" className="add-btn">+ Add Goal</button>
      </form>

      {/* Tasks Table */}
      {tasks.length > 0 && (
        <div className="tasks-container">
          <table className="tasks-table">
            <thead>
              <tr>
                <th className="task-name-header">Goal</th>
                {days.map(day => (
                  <th key={day} className="day-header">{day}</th>
                ))}
                <th className="consistency-header">Score</th>
                <th className="action-header"></th>
              </tr>
            </thead>
            <tbody>
              {tasks.map(task => (
                <tr key={task.id}>
                  <td className="task-name">{task.name}</td>
                  {days.map((day, index) => (
                    <td key={day} className="day-cell">
                      <input
                        type="checkbox"
                        checked={task.completedDays[index]}
                        onChange={() => toggleDay(task.id, index)}
                        className="day-checkbox"
                      />
                    </td>
                  ))}
                  <td className="consistency-cell">
                    {calculateConsistency(task.completedDays)}%
                  </td>
                  <td className="action-cell">
                    <button 
                      onClick={() => deleteTask(task.id)}
                      className="delete-btn"
                    >
                      ✕
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Analysis Button */}
      {tasks.length > 0 && (
        <div className="analysis-btn-container">
          <button 
            className="analysis-btn"
            onClick={() => navigate('/analysis')}
          >
            📊 See Your Analysis
          </button>
        </div>
      )}

      {tasks.length === 0 && (
        <div className="no-tasks">
          <div className="no-tasks-icon">🎯</div>
          <p>No goals added yet.</p>
          <p>Start by adding your daily fitness goals above!</p>
        </div>
      )}
    </div>
  )
}

export default Home
