import { useState, useContext, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import Navbar from '../components/Navbar';
import { AuthContext } from '../context/AuthContext';

export default function Profile() {
    const { user, logout } = useContext(AuthContext);
    const navigate = useNavigate();
    const [showDeleteWarning, setShowDeleteWarning] = useState(false);
    const [profileData, setProfileData] = useState(null);

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const res = await api.get('/profile');
                setProfileData(res.data);
            } catch (err) {
                console.error("Failed to load profile", err);
            }
        };
        fetchProfile();
    }, []);

    // Veri İndirme (GDPR Right to Data Portability) [cite: 568]
    const handleExportData = async () => {
        try {
            const response = await api.get('/profile/export', { responseType: 'blob' });
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', 'health_ai_personal_data.json');
            document.body.appendChild(link);
            link.click();
            link.parentNode.removeChild(link);
        } catch (error) {
            console.error("Export failed", error);
            alert("Failed to export your data.");
        }
    };

    // Hesap Silme (GDPR Right to be Forgotten) [cite: 566]
    const handleDeleteAccount = async () => {
        try {
            await api.delete('/profile');
            logout();
            navigate('/login');
        } catch (error) {
            alert("Failed to delete account.");
        }
    };

    if (!profileData) return <div className="min-h-screen bg-gray-50 pt-20 text-center">Loading...</div>;

    return (
        <div className="min-h-screen bg-gray-50">
            <Navbar />
            <div className="max-w-4xl mx-auto py-10 px-4 sm:px-6 lg:px-8">
                <h1 className="text-3xl font-extrabold text-gray-900 mb-8">Profile & Settings</h1>

                {/* Profil Bilgileri */}
                <div className="bg-white shadow-sm rounded-xl border border-gray-200 p-8 mb-8">
                    <h2 className="text-xl font-bold text-gray-900 mb-6">Account Information</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-500">Institutional Email</label>
                            <div className="mt-1 text-lg font-medium text-gray-900">{profileData.email}</div>
                        </div>
                        <div>
    <label className="block text-sm font-medium text-gray-500">Full Name</label>
    <div className="mt-1 text-lg font-medium text-gray-900">{profileData.full_name || 'Not provided'}</div>
</div>
                        <div>
                            <label className="block text-sm font-medium text-gray-500">Platform Role</label>
                            <div className="mt-1"><span className="px-3 py-1 rounded-full text-sm font-bold bg-blue-100 text-blue-800 uppercase tracking-wide">{profileData.role}</span></div>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-500">Account Status</label>
                            <div className="mt-1 text-green-600 font-medium flex items-center">
                                <svg className="w-5 h-5 mr-1" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd"></path></svg>
                                Verified (.edu)
                            </div>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-500">Joined Date</label>
                            <div className="mt-1 text-gray-900">{new Date(profileData.created_at).toLocaleDateString()}</div>
                        </div>
                    </div>
                </div>

                {/* GDPR: Veri Dışa Aktarma */}
                <div className="bg-white shadow-sm rounded-xl border border-gray-200 p-8 mb-8">
                    <h2 className="text-xl font-bold text-gray-900 mb-2">Export Your Data (GDPR)</h2>
                    <p className="text-sm text-gray-500 mb-4">Download a copy of all your personal data, including your posts and meeting requests, in JSON format.</p>
                    <button onClick={handleExportData} className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-medium shadow-sm transition-colors">
                        Download My Data
                    </button>
                </div>

                {/* GDPR: Hesap Silme */}
                <div className="bg-white shadow-sm rounded-xl border border-red-200 p-8">
                    <h2 className="text-xl font-bold text-red-600 mb-2">Danger Zone</h2>
                    <p className="text-sm text-gray-500 mb-4">Permanently delete your account and all associated data. This action cannot be undone.</p>
                    
                    {!showDeleteWarning ? (
                        <button onClick={() => setShowDeleteWarning(true)} className="bg-white border border-red-600 text-red-600 hover:bg-red-50 px-6 py-2 rounded-lg font-medium transition-colors">
                            Delete Account
                        </button>
                    ) : (
                        <div className="bg-red-50 p-4 rounded-lg border border-red-200">
                            <p className="text-sm font-bold text-red-800 mb-3">Are you absolutely sure? All your posts, meeting requests, and personal data will be wiped from our servers completely.</p>
                            <div className="flex gap-4">
                                <button onClick={handleDeleteAccount} className="bg-red-600 hover:bg-red-700 text-white px-6 py-2 rounded-lg font-medium shadow-sm transition-colors">
                                    Yes, Delete My Account
                                </button>
                                <button onClick={() => setShowDeleteWarning(false)} className="bg-white border border-gray-300 text-gray-700 hover:bg-gray-50 px-6 py-2 rounded-lg font-medium transition-colors">
                                    Cancel
                                </button>
                            </div>
                        </div>
                    )}
                </div>

            </div>
        </div>
    );
}