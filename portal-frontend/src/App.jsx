import { Routes, Route } from "react-router-dom"

import Login from "./pages/Login.jsx"
import Dashboard from "./pages/Dashboard.jsx"
import Courses from "./pages/Courses.jsx"
import Assignments from "./pages/Assignments.jsx"
import Profile from "./pages/Profile.jsx"

function App() {
  return (
    <Routes>
      <Route path="/" element={<Login />} />
      <Route path="/dashboard" element={<Dashboard />} />
      <Route path="/courses" element={<Courses />} />
      <Route path="/assignments" element={<Assignments />} />
      <Route path="/profile" element={<Profile />} />
    </Routes>
  )
}

export default App