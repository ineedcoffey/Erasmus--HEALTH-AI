import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useContext } from 'react';
import { AuthContext } from './context/AuthContext';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import CreatePost from './pages/CreatePost';
import PostDetail from './pages/PostDetail';
import AdminPanel from './pages/AdminPanel';
import Profile from './pages/Profile';
import EditPost from './pages/EditPost';

// Login olmayan kullanıcıları engelleyen koruyucu component
const PrivateRoute = ({ children }) => {
    const { user, loading } = useContext(AuthContext);
    if (loading) return <div>Loading...</div>;
    return user ? children : <Navigate to="/login" />;
};

function App() {
    return (
        <Router>
            <Routes>
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                
                {/* Korunan Route'lar */}
                <Route path="/dashboard" element={
                    <PrivateRoute>
                        <Dashboard />
                    </PrivateRoute>
                } />

                <Route path="/create-post" element={
        <PrivateRoute>
            <CreatePost />
        </PrivateRoute>
    } />
        // Routes kısmına Dashboard route'unun altına şunu ekle:
<Route path="/post/:id" element={
    <PrivateRoute>
        <PostDetail />
    </PrivateRoute>
} />

<Route path="/admin" element={
    <PrivateRoute>
        <AdminPanel />
    </PrivateRoute>
} />

<Route path="/profile" element={
    <PrivateRoute>
        <Profile />
    </PrivateRoute>
} />

<Route path="/edit-post/:id" element={
    <PrivateRoute>
        <EditPost />
    </PrivateRoute>
} />

                {/* Default yönlendirme */}
                <Route path="*" element={<Navigate to="/login" />} />
            </Routes>
        </Router>
    );
}

export default App;