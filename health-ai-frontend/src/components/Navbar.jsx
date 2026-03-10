// Navbar.jsx dosyasını tamamen güncelliyoruz
import { useContext, useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { AuthContext } from '../context/AuthContext';

export default function Navbar() {
    const { user, logout } = useContext(AuthContext);
    const navigate = useNavigate();
    const [showNotifications, setShowNotifications] = useState(false);
    const [notifications, setNotifications] = useState([]);

    useEffect(() => {
        if (user) {
            fetchNotifications();
        }
    }, [user]);

    const fetchNotifications = async () => {
        try {
            const res = await api.get('/notifications');
            setNotifications(res.data);
        } catch (err) {
            console.error(err);
        }
    };

    const markAsRead = async (id) => {
        try {
            await api.patch(`/notifications/${id}/read`);
            setNotifications(notifications.map(n => n.id === id ? { ...n, is_read: true } : n));
        } catch (err) {
            console.error(err);
        }
    };

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const unreadCount = notifications.filter(n => !n.is_read).length;

    return (
        <nav className="bg-white shadow-sm border-b border-gray-200">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between h-16">
                    <div className="flex items-center">
                        <Link to="/dashboard" className="flex-shrink-0 flex items-center">
                            <span className="text-2xl font-extrabold text-blue-600 tracking-tight">HEALTH AI</span>
                        </Link>
                        <div className="hidden sm:ml-8 sm:flex sm:space-x-8">
                            <Link to="/dashboard" className="text-gray-900 inline-flex items-center px-1 pt-1 border-b-2 border-transparent hover:border-blue-500 text-sm font-medium">Dashboard</Link>
                            <Link to="/create-post" className="text-gray-900 inline-flex items-center px-1 pt-1 border-b-2 border-transparent hover:border-blue-500 text-sm font-medium">Create Post</Link>
                            {user?.role === 'admin' && (
                                <Link to="/admin" className="text-red-600 inline-flex items-center px-1 pt-1 border-b-2 border-transparent hover:border-red-500 text-sm font-medium">Admin Panel</Link>
                            )}
                        </div>
                    </div>
                    
                    <div className="flex items-center space-x-6">
                        {/* Notifications */}
                        <div className="relative">
                            <button onClick={() => setShowNotifications(!showNotifications)} className="text-gray-500 hover:text-blue-600 relative transition-colors">
                                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"></path></svg>
                                {unreadCount > 0 && (
                                    <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[10px] text-white font-bold ring-2 ring-white">{unreadCount}</span>
                                )}
                            </button>
                            
                            {showNotifications && (
                                <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-lg border border-gray-100 py-2 z-50 max-h-96 overflow-y-auto">
                                    <div className="px-4 py-2 border-b border-gray-100">
                                        <h3 className="text-sm font-bold text-gray-900">Notifications</h3>
                                    </div>
                                    {notifications.length === 0 ? (
                                        <div className="px-4 py-3 text-sm text-gray-500 text-center">No notifications</div>
                                    ) : (
                                        notifications.map(n => (
                                            <div key={n.id} onClick={() => markAsRead(n.id)} className={`px-4 py-3 cursor-pointer border-b border-gray-50 ${n.is_read ? 'bg-white opacity-60' : 'bg-blue-50'}`}>
                                                <p className="text-sm text-gray-800 font-medium">{n.message}</p>
                                                <p className="text-xs text-gray-500 mt-1">{new Date(n.created_at).toLocaleString()}</p>
                                            </div>
                                        ))
                                    )}
                                </div>
                            )}
                        </div>

                        {/* Profile */}
                        <div className="flex items-center space-x-4 border-l border-gray-200 pl-6">
                            <Link to="/profile" className="text-sm font-medium text-gray-700 hover:text-blue-600 transition-colors">
                                {user?.email} <span className="px-2 py-1 ml-1 text-xs rounded-full bg-blue-100 text-blue-800">{user?.role}</span>
                            </Link>
                            <button onClick={handleLogout} className="text-gray-500 hover:text-red-600 text-sm font-medium transition-colors">Logout</button>
                        </div>
                    </div>
                </div>
            </div>
        </nav>
    );
}