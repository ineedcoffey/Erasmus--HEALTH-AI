import { useState, useEffect, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom'; // ÇÖKME HATASI BURADAYDI (Link eklendi)
import api from '../services/api';
import Navbar from '../components/Navbar';
import { AuthContext } from '../context/AuthContext';

export default function AdminPanel() {
    const { user } = useContext(AuthContext);
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState('users'); 
    
    const [users, setUsers] = useState([]);
    const [posts, setPosts] = useState([]);
    const [logs, setLogs] = useState([]);
    const [loading, setLoading] = useState(false);

    // Yeni: Log Filtreleme ve Sıralama State'leri
    const [logSearch, setLogSearch] = useState('');
    const [sortConfig, setSortConfig] = useState({ key: 'created_at', direction: 'desc' });

    useEffect(() => {
        if (user && user.role !== 'admin') navigate('/dashboard');
    }, [user, navigate]);

    useEffect(() => {
        fetchData();
    }, [activeTab]);

    const fetchData = async () => {
        setLoading(true);
        try {
            if (activeTab === 'users') setUsers((await api.get('/admin/users')).data);
            else if (activeTab === 'posts') setPosts((await api.get('/posts?status=')).data);
            else if (activeTab === 'logs') setLogs((await api.get('/admin/logs')).data);
        } catch (error) {
            console.error("Error fetching data:", error);
        }
        setLoading(false);
    };

    const handleDeletePost = async (postId) => {
        if (window.confirm("Are you sure you want to remove this post?")) {
            try {
                await api.delete(`/admin/posts/${postId}`);
                setPosts(posts.filter(p => p.id !== postId)); 
            } catch (err) { alert("Failed to remove post."); }
        }
    };

    const handleDeleteUser = async (userId) => {
        if (window.confirm("Are you sure you want to permanently delete this user?")) {
            try {
                await api.delete(`/admin/users/${userId}`);
                setUsers(users.filter(u => u.id !== userId));
            } catch (err) { alert("Failed to delete user."); }
        }
    };

    const handleExportLogs = async () => {
        try {
            const response = await api.get('/admin/logs/export', { responseType: 'blob' });
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', 'health_ai_activity_logs.csv');
            document.body.appendChild(link);
            link.click();
            link.parentNode.removeChild(link);
        } catch (error) { alert("Export failed"); }
    };

    // Yeni: Log Tablosu Sıralama Fonksiyonu
    const handleSort = (key) => {
        let direction = 'asc';
        if (sortConfig.key === key && sortConfig.direction === 'asc') direction = 'desc';
        setSortConfig({ key, direction });
    };

    // Yeni: Arama ve Sıralama Uygulanmış Loglar
    const processedLogs = [...logs]
        .filter(l => 
            (l.action_code || '').toLowerCase().includes(logSearch.toLowerCase()) ||
            (l.full_name || '').toLowerCase().includes(logSearch.toLowerCase()) ||
            (l.email || '').toLowerCase().includes(logSearch.toLowerCase())
        )
        .sort((a, b) => {
            if (a[sortConfig.key] < b[sortConfig.key]) return sortConfig.direction === 'asc' ? -1 : 1;
            if (a[sortConfig.key] > b[sortConfig.key]) return sortConfig.direction === 'asc' ? 1 : -1;
            return 0;
        });

    if (user?.role !== 'admin') return null; 

    return (
        <div className="min-h-screen bg-gray-50">
            <Navbar />
            <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between items-center mb-8">
                    <h1 className="text-3xl font-extrabold text-gray-900">Admin Dashboard</h1>
                    {activeTab === 'logs' && (
                        <button onClick={handleExportLogs} className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg font-medium shadow-sm transition-colors flex items-center gap-2">
                            Export Logs (CSV)
                        </button>
                    )}
                </div>

                <div className="flex border-b border-gray-200 mb-6">
                    <button onClick={() => setActiveTab('users')} className={`py-3 px-6 text-sm font-medium ${activeTab === 'users' ? 'border-b-2 border-blue-600 text-blue-600' : 'text-gray-500'}`}>Users</button>
                    <button onClick={() => setActiveTab('posts')} className={`py-3 px-6 text-sm font-medium ${activeTab === 'posts' ? 'border-b-2 border-blue-600 text-blue-600' : 'text-gray-500'}`}>Posts</button>
                    <button onClick={() => setActiveTab('logs')} className={`py-3 px-6 text-sm font-medium ${activeTab === 'logs' ? 'border-b-2 border-blue-600 text-blue-600' : 'text-gray-500'}`}>Activity Logs</button>
                </div>

                <div className="bg-white shadow-sm rounded-xl border border-gray-200 overflow-hidden">
                    {loading ? (
                        <div className="p-8 text-center text-gray-500">Loading data...</div>
                    ) : (
                        <div className="overflow-x-auto">
                            
                            {activeTab === 'users' && (
                                <table className="min-w-full divide-y divide-gray-200">
                                    {/* Users tablo içeriği (Öncekiyle aynı) */}
                                    <thead className="bg-gray-50"><tr><th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">User</th><th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Role</th><th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th></tr></thead>
                                    <tbody className="bg-white divide-y divide-gray-200">
                                        {users.map(u => (
                                            <tr key={u.id}>
                                                <td className="px-6 py-4 whitespace-nowrap"><div className="text-sm font-medium text-gray-900">{u.full_name || 'User'}</div><div className="text-sm text-gray-500">{u.email}</div></td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm"><span className="px-2 py-1 rounded-full text-xs font-semibold bg-gray-100 text-gray-800">{u.role}</span></td>
                                                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">{u.role !== 'admin' && <button onClick={() => handleDeleteUser(u.id)} className="text-red-600 hover:text-red-900 font-bold">Delete</button>}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            )}

                            {activeTab === 'posts' && (
                                <table className="min-w-full divide-y divide-gray-200">
                                    <thead className="bg-gray-50"><tr><th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Title</th><th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Owner</th><th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th><th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th></tr></thead>
                                    <tbody className="bg-white divide-y divide-gray-200">
                                        {posts.map(p => (
                                            <tr key={p.id}>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 line-clamp-1">{p.title}</td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{p.full_name || p.email}</td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{p.status}</td>
                                                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium flex justify-end gap-4">
                                                    <Link to={`/edit-post/${p.id}`} className="text-blue-600 hover:text-blue-900 font-bold">Edit</Link>
                                                    <button onClick={() => handleDeletePost(p.id)} className="text-red-600 hover:text-red-900 font-bold">Remove</button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            )}

                            {/* LOGS TAB - Arama ve Sıralama Özelliği Eklendi */}
                            {activeTab === 'logs' && (
                                <div>
                                    <div className="p-4 bg-gray-50 border-b border-gray-200">
                                        <input type="text" placeholder="Search by Action Code or User Name..." value={logSearch} onChange={(e) => setLogSearch(e.target.value)} className="w-full md:w-1/3 px-4 py-2 border border-gray-300 rounded-lg text-sm focus:ring-blue-500 focus:border-blue-500"/>
                                    </div>
                                    <table className="min-w-full divide-y divide-gray-200 overflow-visible">
                                        <thead className="bg-gray-100 select-none">
                                            <tr>
                                                <th onClick={() => handleSort('action_code')} className="px-6 py-3 text-left text-xs font-bold text-gray-600 uppercase tracking-wider cursor-pointer hover:bg-gray-200 transition-colors">Action Code {sortConfig.key === 'action_code' && (sortConfig.direction === 'asc' ? '↑' : '↓')}</th>
                                                <th onClick={() => handleSort('action_type')} className="px-6 py-3 text-left text-xs font-bold text-gray-600 uppercase tracking-wider cursor-pointer hover:bg-gray-200 transition-colors">Action Type {sortConfig.key === 'action_type' && (sortConfig.direction === 'asc' ? '↑' : '↓')}</th>
                                                <th onClick={() => handleSort('full_name')} className="px-6 py-3 text-left text-xs font-bold text-gray-600 uppercase tracking-wider cursor-pointer hover:bg-gray-200 transition-colors">User {sortConfig.key === 'full_name' && (sortConfig.direction === 'asc' ? '↑' : '↓')}</th>
                                                <th className="px-6 py-3 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">Target Details</th>
                                                <th onClick={() => handleSort('created_at')} className="px-6 py-3 text-left text-xs font-bold text-gray-600 uppercase tracking-wider cursor-pointer hover:bg-gray-200 transition-colors">Time {sortConfig.key === 'created_at' && (sortConfig.direction === 'asc' ? '↑' : '↓')}</th>
                                            </tr>
                                        </thead>
                                        <tbody className="bg-white divide-y divide-gray-200">
                                            {processedLogs.map(l => (
                                                <tr key={l.id} className="hover:bg-gray-50">
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-gray-900">{l.action_code || 'ACT-0000'}</td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-blue-600">{l.action_type}</td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{l.full_name || 'System'}<br/><span className="text-xs text-gray-400">{l.email}</span></td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 relative">
                                                        {l.target_details ? (
                                                            <div className="group cursor-pointer inline-block">
                                                                <span className="underline decoration-dotted text-gray-700 font-medium">View Payload</span>
                                                                <div className="hidden group-hover:block absolute z-50 w-72 p-3 mt-1 bg-gray-900 text-green-400 text-xs rounded-lg shadow-xl left-6 border border-gray-700 whitespace-pre-wrap">
                                                                    {JSON.stringify(l.target_details, null, 2)}
                                                                </div>
                                                            </div>
                                                        ) : '-'}
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{new Date(l.created_at).toLocaleString()}</td>
                                                </tr>
                                            ))}
                                            {processedLogs.length === 0 && (
                                                <tr><td colSpan="5" className="px-6 py-8 text-center text-gray-500">No logs match your search.</td></tr>
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}