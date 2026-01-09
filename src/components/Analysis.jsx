import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  LineChart, Line, PieChart, Pie, Cell, Legend
} from 'recharts'

const COLORS = ['#0ea5e9', '#06b6d4', '#f59e0b', '#22c55e', '#8b5cf6', '#ec4899', '#14b8a6']

// Reward badges based on consistency
const getReward = (consistency) => {
  if (consistency >= 95) return { badge: '🏆', title: 'LEGEND', message: 'You are unstoppable! True champion mentality!', color: '#FFD700' }
  if (consistency >= 85) return { badge: '🥇', title: 'ELITE', message: 'Outstanding discipline! You\'re in the top tier!', color: '#0ea5e9' }
  if (consistency >= 70) return { badge: '🥈', title: 'WARRIOR', message: 'Great consistency! Keep pushing forward!', color: '#C0C0C0' }
  if (consistency >= 50) return { badge: '🥉', title: 'RISING STAR', message: 'Good progress! Room for improvement!', color: '#CD7F32' }
  if (consistency >= 25) return { badge: '⭐', title: 'BEGINNER', message: 'You started! Now build the momentum!', color: '#888' }
  return { badge: '🌱', title: 'SEEDLING', message: 'Every journey starts with a single step!', color: '#4CAF50' }
}

function Analysis({ tasks }) {
  const navigate = useNavigate()
  const [viewMode, setViewMode] = useState('daily') // daily, weekly, monthly
  
  // Get current month info
  const now = new Date()
  const currentYear = now.getFullYear()
  const currentMonth = now.getMonth()
  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate()
  const monthName = now.toLocaleString('default', { month: 'long' })
  const currentDay = now.getDate()
  
  // Get current week number in the month
  const currentWeek = Math.ceil(currentDay / 7)
  
  // Generate array of days
  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1)

  // Find the last day where ANY task was checked - all days up to that are "tracked"
  const getTrackedDays = () => {
    // Find the last day with any check
    let lastCheckedDay = -1
    for (let d = currentDay - 1; d >= 0; d--) {
      const anyTaskCompleted = tasks.some(task => task.completedDays[d])
      if (anyTaskCompleted) {
        lastCheckedDay = d
        break
      }
    }
    
    // If no checks at all, return empty
    if (lastCheckedDay === -1) return []
    
    // Return all days from 0 to lastCheckedDay (inclusive)
    // This includes days with 0% completion
    return Array.from({ length: lastCheckedDay + 1 }, (_, i) => i)
  }

  const trackedDays = getTrackedDays()
  const totalTrackedDays = trackedDays.length

  // Calculate consistency based on TRACKED DAYS only
  const calculateConsistency = (completedDays) => {
    if (totalTrackedDays === 0) return 0
    const completedOnTrackedDays = trackedDays.filter(d => completedDays[d]).length
    return Math.round((completedOnTrackedDays / totalTrackedDays) * 100)
  }

  // Calculate total stats based on tracked days only
  const totalTasks = tasks.length
  const totalCompleted = tasks.reduce((acc, task) => 
    acc + trackedDays.filter(d => task.completedDays[d]).length, 0
  )
  const totalPossible = totalTasks * totalTrackedDays
  const overallConsistency = totalPossible > 0 
    ? Math.round((totalCompleted / totalPossible) * 100) 
    : 0

  // Prepare data for charts - using tracked days basis
  const goalConsistencyData = tasks.map(task => {
    const completedOnTrackedDays = trackedDays.filter(d => task.completedDays[d]).length
    return {
      name: task.name.length > 10 ? task.name.substring(0, 10) + '...' : task.name,
      fullName: task.name,
      consistency: totalTrackedDays > 0 ? Math.round((completedOnTrackedDays / totalTrackedDays) * 100) : 0,
      completed: completedOnTrackedDays,
      total: totalTrackedDays
    }
  })

  // Daily completion data (how many tasks completed each day)
  const dailyData = trackedDays.map(dayIndex => {
    const completedCount = tasks.reduce((acc, task) => 
      acc + (task.completedDays[dayIndex] ? 1 : 0), 0
    )
    return {
      day: `Day ${dayIndex + 1}`,
      dayNum: dayIndex + 1,
      completed: completedCount,
      percentage: totalTasks > 0 ? Math.round((completedCount / totalTasks) * 100) : 0
    }
  })

  // Weekly breakdown - calculate each week's consistency based on tracked days
  const getWeeklyData = () => {
    const weeks = []
    const totalWeeks = Math.ceil(currentDay / 7)
    
    for (let i = 0; i < totalWeeks; i++) {
      const weekStart = i * 7
      const weekEnd = Math.min((i + 1) * 7, currentDay)
      
      // Get tracked days in this week
      const trackedInWeek = trackedDays.filter(d => d >= weekStart && d < weekEnd)
      const daysTrackedInWeek = trackedInWeek.length
      
      let weekCompleted = 0
      tasks.forEach(task => {
        trackedInWeek.forEach(d => {
          if (task.completedDays[d]) weekCompleted++
        })
      })
      
      const weekTotal = daysTrackedInWeek * totalTasks
      const weekConsistency = weekTotal > 0 ? Math.round((weekCompleted / weekTotal) * 100) : 0
      
      weeks.push({
        name: `Week ${i + 1}`,
        weekNum: i + 1,
        consistency: weekConsistency,
        daysTracked: daysTrackedInWeek,
        completed: weekCompleted,
        total: weekTotal,
        isCurrent: i + 1 === totalWeeks
      })
    }
    return weeks
  }

  // Get the week with most recent tracked activity
  const getActiveWeekNumber = () => {
    if (trackedDays.length === 0) return currentWeek
    const lastTrackedDay = Math.max(...trackedDays)
    return Math.ceil((lastTrackedDay + 1) / 7)
  }

  const activeWeek = getActiveWeekNumber()

  // Get stats for the active week (week with tracked data)
  const getCurrentWeekStats = () => {
    const weekStart = (activeWeek - 1) * 7
    const weekEnd = activeWeek * 7
    
    // Get tracked days in active week
    const trackedInWeek = trackedDays.filter(d => d >= weekStart && d < weekEnd)
    const daysTrackedInWeek = trackedInWeek.length
    
    let weekCompleted = 0
    tasks.forEach(task => {
      trackedInWeek.forEach(d => {
        if (task.completedDays[d]) weekCompleted++
      })
    })
    
    const weekTotal = daysTrackedInWeek * totalTasks
    return {
      consistency: weekTotal > 0 ? Math.round((weekCompleted / weekTotal) * 100) : 0,
      completed: weekCompleted,
      total: weekTotal,
      days: daysTrackedInWeek
    }
  }

  // Monthly projection - if you continue at current rate
  const getMonthlyProjection = () => {
    const projectedTotal = Math.round((totalCompleted / currentDay) * daysInMonth)
    const maxPossible = totalTasks * daysInMonth
    return {
      projected: projectedTotal,
      max: maxPossible,
      projectedPercent: maxPossible > 0 ? Math.round((projectedTotal / maxPossible) * 100) : 0
    }
  }

  // Find key focus areas
  const getKeyFocusAreas = () => {
    const insights = []
    
    // Find lowest performing goal
    if (goalConsistencyData.length > 0) {
      const sorted = [...goalConsistencyData].sort((a, b) => a.consistency - b.consistency)
      const lowest = sorted[0]
      const highest = sorted[sorted.length - 1]
      
      if (lowest.consistency < 50) {
        insights.push({
          type: 'warning',
          icon: '⚠️',
          title: 'Needs Attention',
          message: `"${lowest.fullName}" has only ${lowest.consistency}% consistency. Consider breaking it into smaller daily actions.`
        })
      }
      
      if (highest.consistency >= 70) {
        insights.push({
          type: 'success',
          icon: '🌟',
          title: 'Top Performer',
          message: `"${highest.fullName}" is your strongest habit at ${highest.consistency}%! Keep it up!`
        })
      }
    }
    
    // Check for streaks
    const recentDays = dailyData.slice(-7)
    const avgRecent = recentDays.length > 0 
      ? Math.round(recentDays.reduce((a, b) => a + b.percentage, 0) / recentDays.length)
      : 0
    
    if (avgRecent < 50) {
      insights.push({
        type: 'warning',
        icon: '📉',
        title: 'Recent Decline',
        message: `Your last 7 days average is ${avgRecent}%. Time to refocus and get back on track!`
      })
    } else if (avgRecent >= 80) {
      insights.push({
        type: 'success',
        icon: '🔥',
        title: 'On Fire!',
        message: `Amazing! ${avgRecent}% average in the last 7 days. You're building momentum!`
      })
    }
    
    // Check consistency pattern
    if (dailyData.length >= 5) {
      const weekdayPerf = dailyData.filter((_, i) => {
        const dayOfWeek = new Date(currentYear, currentMonth, i + 1).getDay()
        return dayOfWeek !== 0 && dayOfWeek !== 6
      })
      const weekendPerf = dailyData.filter((_, i) => {
        const dayOfWeek = new Date(currentYear, currentMonth, i + 1).getDay()
        return dayOfWeek === 0 || dayOfWeek === 6
      })
      
      if (weekdayPerf.length > 0 && weekendPerf.length > 0) {
        const weekdayAvg = Math.round(weekdayPerf.reduce((a, b) => a + b.percentage, 0) / weekdayPerf.length)
        const weekendAvg = Math.round(weekendPerf.reduce((a, b) => a + b.percentage, 0) / weekendPerf.length)
        
        if (weekdayAvg - weekendAvg > 20) {
          insights.push({
            type: 'tip',
            icon: '📅',
            title: 'Weekend Slump',
            message: `You perform ${weekdayAvg - weekendAvg}% better on weekdays. Plan your weekends better!`
          })
        }
      }
    }
    
    if (insights.length === 0) {
      insights.push({
        type: 'tip',
        icon: '💡',
        title: 'Keep Going',
        message: 'Track more days to unlock personalized insights and recommendations!'
      })
    }
    
    return insights
  }

  const reward = getReward(overallConsistency)
  const weeklyData = getWeeklyData()
  const currentWeekStats = getCurrentWeekStats()
  const monthlyProjection = getMonthlyProjection()

  if (tasks.length === 0) {
    return (
      <div className="app">
        <div className="analysis-header">
          <button className="back-btn" onClick={() => navigate('/')}>
            ← Back to Tracker
          </button>
        </div>
        <div className="no-tasks">
          <div className="no-tasks-icon">📊</div>
          <p>No data to analyze yet.</p>
          <p>Add some goals and track your progress first!</p>
        </div>
      </div>
    )
  }

  return (
    <div className="app">
      <div className="analysis-header">
        <button className="back-btn" onClick={() => navigate('/')}>
          ← Back to Tracker
        </button>
      </div>
      
      <p className="subtitle">Your Progress Report</p>
      <h1>PERFORMANCE <span className="highlight">ANALYSIS</span></h1>
      <h2>{monthName} {currentYear} • {totalTrackedDays} Days Tracked</h2>

      <div className="analysis-section">
        {/* Reward Badge */}
        <div className="reward-card" style={{ borderColor: reward.color }}>
          <div className="reward-badge">{reward.badge}</div>
          <div className="reward-content">
            <h3 className="reward-title" style={{ color: reward.color }}>{reward.title}</h3>
            <p className="reward-message">{reward.message}</p>
            <div className="reward-score">Overall Score: {overallConsistency}% ({totalCompleted}/{totalPossible} tasks on {totalTrackedDays} tracked days)</div>
          </div>
        </div>

        {/* View Mode Tabs */}
        <div className="view-mode-tabs">
          <button 
            className={`view-tab ${viewMode === 'daily' ? 'active' : ''}`}
            onClick={() => setViewMode('daily')}
          >
            📅 Daily
          </button>
          <button 
            className={`view-tab ${viewMode === 'weekly' ? 'active' : ''}`}
            onClick={() => setViewMode('weekly')}
          >
            📊 Weekly
          </button>
          <button 
            className={`view-tab ${viewMode === 'monthly' ? 'active' : ''}`}
            onClick={() => setViewMode('monthly')}
          >
            📆 Monthly
          </button>
        </div>

        {/* Daily View */}
        {viewMode === 'daily' && (
          <div className="view-content">
            <div className="period-stats">
              <div className="period-stat-card highlight-card">
                <div className="period-stat-icon">📅</div>
                <div className="period-stat-info">
                  <span className="period-stat-value">{overallConsistency}%</span>
                  <span className="period-stat-label">Overall Consistency</span>
                </div>
              </div>
              <div className="period-stat-card">
                <div className="period-stat-info">
                  <span className="period-stat-value">{totalCompleted}/{totalPossible}</span>
                  <span className="period-stat-label">Tasks Done ({totalTrackedDays} days)</span>
                </div>
              </div>
              <div className="period-stat-card">
                <div className="period-stat-info">
                  <span className="period-stat-value">{dailyData.length > 0 ? dailyData[dailyData.length - 1].percentage : 0}%</span>
                  <span className="period-stat-label">Last Tracked Day</span>
                </div>
              </div>
            </div>

            <div className="chart-card">
              <h3>📈 Daily Progress ({totalTrackedDays} Tracked Days)</h3>
              <ResponsiveContainer width="100%" height={280}>
                <LineChart data={dailyData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#eee" />
                  <XAxis dataKey="day" tick={{ fill: '#666', fontSize: 10 }} interval={0} />
                  <YAxis domain={[0, 100]} tick={{ fill: '#666' }} />
                  <Tooltip 
                    contentStyle={{ background: '#fff', border: '1px solid #eee', borderRadius: '8px' }}
                    formatter={(value) => [`${value}%`, 'Completion']}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="percentage" 
                    stroke="#0ea5e9" 
                    strokeWidth={3}
                    dot={{ fill: '#0ea5e9', strokeWidth: 2 }}
                    activeDot={{ r: 8 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {/* Weekly View */}
        {viewMode === 'weekly' && (
          <div className="view-content">
            <div className="period-stats">
              <div className="period-stat-card highlight-card">
                <div className="period-stat-icon">📊</div>
                <div className="period-stat-info">
                  <span className="period-stat-value">{currentWeekStats.consistency}%</span>
                  <span className="period-stat-label">Week {activeWeek} Score</span>
                </div>
              </div>
              <div className="period-stat-card">
                <div className="period-stat-info">
                  <span className="period-stat-value">{currentWeekStats.completed}/{currentWeekStats.total}</span>
                  <span className="period-stat-label">Week {activeWeek} Tasks</span>
                </div>
              </div>
              <div className="period-stat-card">
                <div className="period-stat-info">
                  <span className="period-stat-value">{currentWeekStats.days}</span>
                  <span className="period-stat-label">Days Tracked in Week {activeWeek}</span>
                </div>
              </div>
            </div>

            <div className="chart-card">
              <h3>📊 Weekly Breakdown</h3>
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={weeklyData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#eee" />
                  <XAxis dataKey="name" tick={{ fill: '#666' }} />
                  <YAxis domain={[0, 100]} tick={{ fill: '#666' }} />
                  <Tooltip 
                    contentStyle={{ background: '#fff', border: '1px solid #eee', borderRadius: '8px' }}
                    formatter={(value, name, props) => [
                      `${value}% (${props.payload.completed}/${props.payload.total} tasks)`,
                      'Consistency'
                    ]}
                  />
                  <Bar dataKey="consistency" radius={[8, 8, 0, 0]}>
                    {weeklyData.map((entry, index) => (
                      <Cell 
                        key={`cell-${index}`} 
                        fill={entry.isCurrent ? '#0ea5e9' : '#06b6d4'} 
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="weekly-details">
              {weeklyData.map((week) => (
                <div key={week.weekNum} className={`week-card ${week.isCurrent ? 'current' : ''}`}>
                  <div className="week-header">
                    <span className="week-name">{week.name} {week.isCurrent && '(Current)'}</span>
                    <span className="week-consistency" style={{ color: week.consistency >= 70 ? '#4CAF50' : week.consistency >= 50 ? '#f7931e' : '#ff5252' }}>
                      {week.consistency}%
                    </span>
                  </div>
                  <div className="week-progress">
                    <div className="week-progress-bar">
                      <div 
                        className="week-progress-fill" 
                        style={{ width: `${week.consistency}%`, background: week.consistency >= 70 ? '#4CAF50' : week.consistency >= 50 ? '#f7931e' : '#ff5252' }}
                      ></div>
                    </div>
                    <span className="week-stats">{week.completed}/{week.total} tasks • {week.daysTracked} days</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Monthly View */}
        {viewMode === 'monthly' && (
          <div className="view-content">
            <div className="period-stats">
              <div className="period-stat-card highlight-card">
                <div className="period-stat-icon">📆</div>
                <div className="period-stat-info">
                  <span className="period-stat-value">{overallConsistency}%</span>
                  <span className="period-stat-label">{monthName} Score</span>
                </div>
              </div>
              <div className="period-stat-card">
                <div className="period-stat-info">
                  <span className="period-stat-value">{monthlyProjection.projectedPercent}%</span>
                  <span className="period-stat-label">Projected Month End</span>
                </div>
              </div>
              <div className="period-stat-card">
                <div className="period-stat-info">
                  <span className="period-stat-value">{daysInMonth - currentDay}</span>
                  <span className="period-stat-label">Days Remaining</span>
                </div>
              </div>
            </div>

            <div className="charts-grid">
              <div className="chart-card">
                <h3>🥧 Month Progress</h3>
                <ResponsiveContainer width="100%" height={250}>
                  <PieChart>
                    <Pie
                      data={[
                        { name: 'Completed', value: totalCompleted },
                        { name: 'Missed', value: totalPossible - totalCompleted }
                      ]}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={90}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      <Cell fill="#4CAF50" />
                      <Cell fill="#ffcdd2" />
                    </Pie>
                    <Tooltip 
                      contentStyle={{ background: '#fff', border: '1px solid #eee', borderRadius: '8px' }}
                    />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <div className="chart-card">
                <h3>🎯 Goal-wise Consistency ({totalTrackedDays} tracked days)</h3>
                <ResponsiveContainer width="100%" height={250}>
                  <BarChart data={goalConsistencyData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#eee" />
                    <XAxis dataKey="name" tick={{ fill: '#666', fontSize: 12 }} />
                    <YAxis domain={[0, 100]} tick={{ fill: '#666' }} />
                    <Tooltip 
                      contentStyle={{ background: '#fff', border: '1px solid #eee', borderRadius: '8px' }}
                      formatter={(value, name, props) => [
                        `${value}% (${props.payload.completed}/${props.payload.total} days)`,
                        'Consistency'
                      ]}
                    />
                    <Bar dataKey="consistency" radius={[8, 8, 0, 0]}>
                      {goalConsistencyData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="monthly-projection">
              <h3>🔮 Month-End Projection</h3>
              <p>If you continue at your current rate, by the end of {monthName} you will complete approximately <strong>{monthlyProjection.projected}</strong> out of <strong>{monthlyProjection.max}</strong> total tasks ({monthlyProjection.projectedPercent}%).</p>
            </div>
          </div>
        )}

        {/* Key Focus Areas */}
        <div className="focus-section">
          <h3>🔑 Key Focus Areas</h3>
          <div className="insights-grid">
            {getKeyFocusAreas().map((insight, index) => (
              <div key={index} className={`insight-card ${insight.type}`}>
                <div className="insight-icon">{insight.icon}</div>
                <div className="insight-content">
                  <h4>{insight.title}</h4>
                  <p>{insight.message}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Individual Goal Details */}
        <div className="goals-detail-section">
          <h3>📋 Individual Goal Analysis ({totalTrackedDays} tracked days)</h3>
          <div className="goals-detail-grid">
            {tasks.map((task, index) => {
              const completedOnTrackedDays = trackedDays.filter(d => task.completedDays[d]).length
              const consistency = totalTrackedDays > 0 ? Math.round((completedOnTrackedDays / totalTrackedDays) * 100) : 0
              const goalReward = getReward(consistency)
              
              // Calculate current streak (based on tracked days)
              let currentStreak = 0
              for (let i = trackedDays.length - 1; i >= 0; i--) {
                if (task.completedDays[trackedDays[i]]) currentStreak++
                else break
              }
              
              // Calculate longest streak (based on tracked days)
              let longestStreak = 0
              let tempStreak = 0
              for (let i = 0; i < trackedDays.length; i++) {
                if (task.completedDays[trackedDays[i]]) {
                  tempStreak++
                  longestStreak = Math.max(longestStreak, tempStreak)
                } else {
                  tempStreak = 0
                }
              }
              
              return (
                <div key={task.id} className="goal-detail-card">
                  <div className="goal-detail-header" style={{ borderLeftColor: COLORS[index % COLORS.length] }}>
                    <span className="goal-detail-badge">{goalReward.badge}</span>
                    <h4>{task.name}</h4>
                  </div>
                  <div className="goal-detail-stats">
                    <div className="goal-stat">
                      <span className="goal-stat-value">{consistency}%</span>
                      <span className="goal-stat-label">Consistency</span>
                    </div>
                    <div className="goal-stat">
                      <span className="goal-stat-value">{completedOnTrackedDays}/{totalTrackedDays}</span>
                      <span className="goal-stat-label">Days Done</span>
                    </div>
                    <div className="goal-stat">
                      <span className="goal-stat-value">{currentStreak}</span>
                      <span className="goal-stat-label">Current Streak</span>
                    </div>
                    <div className="goal-stat">
                      <span className="goal-stat-value">{longestStreak}</span>
                      <span className="goal-stat-label">Best Streak</span>
                    </div>
                  </div>
                  <div className="goal-progress-bar">
                    <div 
                      className="goal-progress-fill" 
                      style={{ 
                        width: `${consistency}%`,
                        background: `linear-gradient(90deg, ${COLORS[index % COLORS.length]}, ${COLORS[(index + 1) % COLORS.length]})`
                      }}
                    ></div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}

export default Analysis
