import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import Navbar from '../components/Navbar';

export default function CreatePost() {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        title: '',
        domain: '',
        expertise: '',
        city: '',
        stage: 'Idea',
        description: ''
    });
    const [error, setError] = useState('');

    const handleSubmit = async (e, postStatus) => {
        e.preventDefault();
        setError('');

        try {
            // Backend'e status bilgisini de (draft veya active) gönderiyoruz
            await api.post('/posts', { ...formData, status: postStatus });
            navigate('/dashboard'); // Başarılı olunca Dashboard'a dön
        } catch (err) {
            setError(err.response?.data?.error || 'Failed to create post');
        }
    };

    return (
        <div className="min-h-screen bg-gray-50">
            <Navbar />
            <div className="max-w-3xl mx-auto py-10 px-4 sm:px-6 lg:px-8">
                <div className="bg-white shadow-xl rounded-2xl p-8">
                    <h1 className="text-2xl font-bold text-gray-900 mb-6">Create a New Collaboration Post</h1>
                    
                    {error && <div className="mb-4 p-3 bg-red-100 text-red-700 rounded-lg text-sm">{error}</div>}

                    <form className="space-y-6">
                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-1">Project Title</label>
                            <input 
                                type="text" required 
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                                placeholder="e.g. AI-Assisted Cardiology Diagnosis"
                                value={formData.title}
                                onChange={(e) => setFormData({...formData, title: e.target.value})}
                            />
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-1">Working Domain</label>
                                <input 
                                    type="text" required 
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                    placeholder="e.g. Cardiology, Machine Learning"
                                    value={formData.domain}
                                    onChange={(e) => setFormData({...formData, domain: e.target.value})}
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-1">Required Expertise</label>
                                <input 
                                    type="text" required 
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                    placeholder="e.g. Clinical Validation, Python Developer"
                                    value={formData.expertise}
                                    onChange={(e) => setFormData({...formData, expertise: e.target.value})}
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-1">City</label>
                                <input 
                                    type="text" required 
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                    placeholder="e.g. Ankara, Munich"
                                    value={formData.city}
                                    onChange={(e) => setFormData({...formData, city: e.target.value})}
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-1">Project Stage</label>
                                <select 
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                    value={formData.stage}
                                    onChange={(e) => setFormData({...formData, stage: e.target.value})}
                                >
                                    <option value="Idea">Idea Phase</option>
                                    <option value="Concept Validation">Concept Validation</option>
                                    <option value="Prototype">Prototype Developed</option>
                                    <option value="Pilot Testing">Pilot Testing</option>
                                </select>
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-1">Detailed Description</label>
                            <textarea 
                                required rows="5"
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                placeholder="Describe your project and what kind of partner you are looking for..."
                                value={formData.description}
                                onChange={(e) => setFormData({...formData, description: e.target.value})}
                            />
                        </div>

                        <div className="flex gap-4 pt-4 border-t border-gray-100">
                            {/* Draft Butonu */}
                            <button 
                                type="button" 
                                onClick={(e) => handleSubmit(e, 'draft')}
                                className="flex-1 bg-white text-gray-700 px-4 py-3 border border-gray-300 rounded-lg font-medium hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-200 transition-colors"
                            >
                                Save as Draft
                            </button>
                            {/* Publish Butonu */}
                            <button 
                                type="button" 
                                onClick={(e) => handleSubmit(e, 'active')}
                                className="flex-1 bg-blue-600 text-white px-4 py-3 rounded-lg font-medium hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors shadow-md"
                            >
                                Publish Post
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}