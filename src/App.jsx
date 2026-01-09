import { useState } from 'react'
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import Home from './components/Home'
import Analysis from './components/Analysis'
import './App.css'

function App() {
  const [tasks, setTasks] = useState([])

  return (
    <Router>
      <Routes>
        <Route path="/" element={<Home tasks={tasks} setTasks={setTasks} />} />
        <Route path="/analysis" element={<Analysis tasks={tasks} />} />
      </Routes>
    </Router>
  )
}

export default App
