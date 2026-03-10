import { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';
import Navbar from '../components/Navbar';
import { AuthContext } from '../context/AuthContext';

export default function EditPost() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user } = useContext(AuthContext);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    
    const [formData, setFormData] = useState({
        title: '', domain: '', expertise: '', city: '', stage: '', description: '', status: ''
    });

    useEffect(() => {
        const fetchPost = async () => {
            try {
                const response = await api.get(`/posts/${id}`);
                const post = response.data.post;
                
                // Sadece postun sahibi editleyebilir
                if (post.user_id !== user?.id) {
                    navigate('/dashboard');
                    return;
                }
                
                setFormData({
                    title: post.title,
                    domain: post.domain,
                    expertise: post.expertise,
                    city: post.city,
                    stage: post.stage,
                    description: post.description,
                    status: post.status
                });
                setLoading(false);
            } catch (err) {
                setError('Failed to load post.');
                setLoading(false);
            }
        };
        fetchPost();
    }, [id, user, navigate]);

    const handleSubmit = async (e, newStatus) => {
        e.preventDefault();
        setError('');
        try {
            await api.put(`/posts/${id}`, { ...formData, status: newStatus });
            navigate('/dashboard'); 
        } catch (err) {
            setError(err.response?.data?.error || 'Failed to update post');
        }
    };

    if (loading) return <div className="min-h-screen bg-gray-50 pt-20 text-center">Loading...</div>;

    return (
        <div className="min-h-screen bg-gray-50">
            <Navbar />
            <div className="max-w-3xl mx-auto py-10 px-4 sm:px-6 lg:px-8">
                <div className="bg-white shadow-xl rounded-2xl p-8">
                    <div className="flex justify-between items-center mb-6">
                        <h1 className="text-2xl font-bold text-gray-900">Edit Post</h1>
                        <span className="px-3 py-1 bg-gray-100 text-gray-800 rounded-full text-sm font-semibold uppercase">{formData.status}</span>
                    </div>
                    
                    {error && <div className="mb-4 p-3 bg-red-100 text-red-700 rounded-lg text-sm">{error}</div>}

                    <form className="space-y-6">
                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-1">Project Title</label>
                            <input type="text" required className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500" value={formData.title} onChange={(e) => setFormData({...formData, title: e.target.value})} />
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-1">Working Domain</label>
                                <input type="text" required className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500" value={formData.domain} onChange={(e) => setFormData({...formData, domain: e.target.value})} />
                            </div>
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-1">Required Expertise</label>
                                <input type="text" required className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500" value={formData.expertise} onChange={(e) => setFormData({...formData, expertise: e.target.value})} />
                            </div>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-1">City</label>
                                <input type="text" required className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500" value={formData.city} onChange={(e) => setFormData({...formData, city: e.target.value})} />
                            </div>
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-1">Project Stage</label>
                                <select className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500" value={formData.stage} onChange={(e) => setFormData({...formData, stage: e.target.value})}>
                                    <option value="Idea">Idea Phase</option>
                                    <option value="Concept Validation">Concept Validation</option>
                                    <option value="Prototype">Prototype Developed</option>
                                    <option value="Pilot Testing">Pilot Testing</option>
                                </select>
                            </div>
                        </div>
                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-1">Detailed Description</label>
                            <textarea required rows="5" className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500" value={formData.description} onChange={(e) => setFormData({...formData, description: e.target.value})} />
                        </div>

                        <div className="flex gap-4 pt-4 border-t border-gray-100">
                            {/* Güncelleyip tekrar Draft bırakmak için */}
                            <button type="button" onClick={(e) => handleSubmit(e, 'draft')} className="flex-1 bg-white text-gray-700 border border-gray-300 px-4 py-3 rounded-lg font-medium hover:bg-gray-50">
                                Save as Draft
                            </button>
                            {/* Publish etmek için (Draft'tan Active'e geçirir) */}
                            <button type="button" onClick={(e) => handleSubmit(e, 'active')} className="flex-1 bg-blue-600 text-white px-4 py-3 rounded-lg font-medium hover:bg-blue-700 shadow-md">
                                Publish Post
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}