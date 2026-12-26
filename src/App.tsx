import { Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import { AppShell, PublicShell } from './components/Shell'
import Home from './pages/Home'
import { About, Programmes, Contact, Admissions, Faq } from './pages/PublicPages'
import Register from './pages/Register'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import Workspace from './pages/Workspace'

function Guard({children}:{children:React.ReactNode}) {
 const {session,loading,profile}=useAuth()
 if(loading)return <div className="loading-screen"><div className="spinner"/>Preparing your workspace…</div>
 if(!session)return <Navigate to="/login" replace/>
 if(!profile)return <div className="loading-screen">Your profile is being prepared. Refresh in a moment.</div>
 return <>{children}</>
}
function Router(){return <Routes>
 <Route element={<PublicShell/>}><Route path="/" element={<Home/>}/><Route path="/about" element={<About/>}/><Route path="/programmes" element={<Programmes/>}/><Route path="/admissions" element={<Admissions/>}/><Route path="/contact" element={<Contact/>}/><Route path="/faq" element={<Faq/>}/><Route path="/register" element={<Register/>}/></Route>
 <Route path="/login" element={<Login/>}/>
 <Route path="/app" element={<Guard><AppShell/></Guard>}><Route index element={<Dashboard/>}/><Route path=":section" element={<Workspace/>}/></Route>
 <Route path="*" element={<Navigate to="/" replace/>}/>
 </Routes>}
export default function App(){return <AuthProvider><Router/></AuthProvider>}