import { useEffect, useState } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import Home from './pages/Home'
import AddTrailer from './pages/AddTrailer'
import TrailerDetails from './pages/TrailerDetails'
import Toast from './components/Toast'


export default function App() {
const [toast, setToast] = useState(null)
const [user, setUser] = useState(null)


// persist simple auth
useEffect(() => {
const saved = localStorage.getItem('auth_user')
if (saved) setUser(JSON.parse(saved))
}, [])


function handleLogin(user) {
  setUser(user);
  setToast({ title: "Logged in", text: `Hi ${user.name || user.email}!`, tone: "success" });
}
function handleLogout() {
  setUser(null);
  localStorage.removeItem("auth_user");
  localStorage.removeItem("auth_token");
  setToast({ title: "Logged out", tone: "success" });
}



return (

    
<div className="min-h-screen flex flex-col bg-slate-50">
<Navbar user={user} onLogin={handleLogin} onLogout={handleLogout} />
<main className="container mx-auto max-w-6xl flex-1 px-4 sm:px-6 py-6">
<Routes>
<Route path="/" element={<Home user={user} pushToast={setToast} />} />
<Route path="/add" element={<AddTrailer user={user} pushToast={setToast} />} />

<Route path="/trailers/:id" element={<TrailerDetails user={user} pushToast={setToast} />} />
<Route path="*" element={<Navigate to="/" replace />} />

</Routes>
</main>
<Footer />
<Toast toast={toast} onClose={() => setToast(null)} />

</div>


)
}