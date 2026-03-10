import { useState, useEffect, useContext } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import Navbar from '../components/Navbar';
import { AuthContext } from '../context/AuthContext';

export default function Dashboard() {
    const { user } = useContext(AuthContext);
    const [posts, setPosts] = useState([]);
    
    // Filtre State'leri (Search eklendi)
    const [filters, setFilters] = useState({
        search: '', 
        domain: '',
        city: '',
        expertise: '',
        status: 'active'
    });

    const fetchPosts = async () => {
        try {
            const queryParams = new URLSearchParams(filters).toString();
            const response = await api.get(`/posts?${queryParams}`);
            setPosts(response.data);
        } catch (error) {
            console.error("Failed to fetch posts", error);
        }
    };

    useEffect(() => {
        fetchPosts();
    }, [filters]);

    const handleFilterChange = (e) => {
        setFilters({ ...filters, [e.target.name]: e.target.value });
    };

    const clearFilters = () => {
        setFilters({ search: '', domain: '', city: '', expertise: '', status: 'active' });
    };

    const getStatusColor = (status) => {
        switch(status) {
            case 'draft': return 'bg-gray-100 text-gray-800';
            case 'active': return 'bg-green-100 text-green-800';
            case 'meeting_scheduled': return 'bg-blue-100 text-blue-800';
            case 'closed': return 'bg-purple-100 text-purple-800';
            default: return 'bg-gray-100 text-gray-800';
        }
    };

    return (
        <div className="min-h-screen bg-gray-50">
            <Navbar />
            
            <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
                <div className="flex flex-col md:flex-row gap-8">
                    
                    {/* SOL TARAF: Filtreleme Paneli */}
                    <div className="w-full md:w-64 flex-shrink-0 space-y-6">
                        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                            <div className="flex justify-between items-center mb-4">
                                <h3 className="text-lg font-semibold text-gray-900">Filters</h3>
                                <button onClick={clearFilters} className="text-sm text-blue-600 hover:text-blue-800 transition-colors">Clear</button>
                            </div>
                            
                            <div className="space-y-4">
                                {/* Search Bar */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Search Keywords</label>
                                    <input type="text" name="search" value={filters.search} onChange={handleFilterChange} className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:ring-blue-500 focus:border-blue-500" placeholder="Search in title..." />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Domain</label>
                                    <input type="text" name="domain" value={filters.domain} onChange={handleFilterChange} className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:ring-blue-500 focus:border-blue-500" placeholder="e.g. Cardiology" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">City</label>
                                    <input type="text" name="city" value={filters.city} onChange={handleFilterChange} className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:ring-blue-500 focus:border-blue-500" placeholder="e.g. Ankara" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Expertise</label>
                                    <input type="text" name="expertise" value={filters.expertise} onChange={handleFilterChange} className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:ring-blue-500 focus:border-blue-500" placeholder="e.g. AI" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                                    <select name="status" value={filters.status} onChange={handleFilterChange} className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:ring-blue-500 focus:border-blue-500">
                                        <option value="">All Statuses</option>
                                        <option value="active">Active</option>
                                        <option value="draft">Draft (My Posts)</option>
                                        <option value="meeting_scheduled">Meeting Scheduled</option>
                                        <option value="closed">Closed</option>
                                    </select>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* SAĞ TARAF: Post Listesi */}
                    <div className="flex-1">
                        <h2 className="text-2xl font-bold text-gray-900 mb-6">Collaboration Opportunities</h2>
                        
                        {posts.length === 0 ? (
                            <div className="bg-white p-8 text-center rounded-xl border border-gray-200 shadow-sm">
                                <p className="text-gray-500">No posts found matching your criteria.</p>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                                {posts.map(post => (
                                    <div key={post.id} className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
                                        <div className="flex justify-between items-start mb-4">
                                            <h3 className="text-lg font-bold text-gray-900 line-clamp-1">{post.title}</h3>
                                            <span className={`px-2 py-1 text-xs font-semibold rounded-full uppercase tracking-wide ${getStatusColor(post.status)}`}>
                                                {post.status}
                                            </span>
                                        </div>
                                        
                                        <p className="text-sm text-gray-600 mb-4 line-clamp-2">{post.description}</p>
                                        
                                        <div className="grid grid-cols-2 gap-2 text-sm mb-6 bg-gray-50 p-3 rounded-lg">
                                            <div><span className="text-gray-500">Domain:</span> <span className="font-medium ml-1">{post.domain}</span></div>
                                            <div><span className="text-gray-500">City:</span> <span className="font-medium ml-1">{post.city}</span></div>
                                            <div><span className="text-gray-500">Expertise:</span> <span className="font-medium ml-1">{post.expertise}</span></div>
                                            <div><span className="text-gray-500">Stage:</span> <span className="font-medium ml-1">{post.stage}</span></div>
                                        </div>

                                        <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                                            <div className="text-xs text-gray-500">
                                                Posted by: <span className="font-bold text-gray-900">{post.full_name || 'Platform User'}</span> <br/>
                                                {post.email} <span className="opacity-75 text-blue-600 font-medium">({post.role})</span>
                                            </div>
                                            <div className="flex gap-2">
                                                {user?.id === post.user_id && (
                                                    <Link to={`/edit-post/${post.id}`} className="text-sm font-medium text-gray-600 bg-gray-100 hover:bg-gray-200 px-4 py-2 rounded-lg transition-colors">
                                                        Edit
                                                    </Link>
                                                )}
                                                <Link to={`/post/${post.id}`} className="text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-lg transition-colors">
                                                    View Details →
                                                </Link>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                </div>
            </div>
        </div>
    );
}