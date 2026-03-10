import { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';
import Navbar from '../components/Navbar';
import { AuthContext } from '../context/AuthContext';

export default function PostDetail() {
    const { id } = useParams(); // URL'den post ID'sini alıyoruz
    const navigate = useNavigate();
    const { user } = useContext(AuthContext);
    
    const [post, setPost] = useState(null);
    const [meetingRequests, setMeetingRequests] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    // Meeting Request Form State'leri
    const [ndaAccepted, setNdaAccepted] = useState(false);
    const [proposedTimes, setProposedTimes] = useState('');
    const [requestSuccess, setRequestSuccess] = useState(false);

    useEffect(() => {
        fetchPostDetails();
    }, [id]);

    const fetchPostDetails = async () => {
        try {
            const response = await api.get(`/posts/${id}`);
            setPost(response.data.post);
            setMeetingRequests(response.data.meetingRequests);
            setLoading(false);
        } catch (err) {
            setError('Failed to load post details.');
            setLoading(false);
        }
    };

    // Başkasının postuna toplantı talebi atma (Senaryo 4)
    const handleSendRequest = async (e) => {
        e.preventDefault();
        setError('');
        try {
            await api.post('/meetings', {
                post_id: post.id,
                nda_accepted: ndaAccepted,
                proposed_times: proposedTimes
            });
            setRequestSuccess(true);
            setProposedTimes('');
            setNdaAccepted(false);
        } catch (err) {
            setError(err.response?.data?.error || 'Failed to send request');
        }
    };

    // Kendi postumuza gelen talebi onaylama/reddetme (Senaryo 4)
    const handleMeetingStatus = async (requestId, status) => {
        try {
            await api.patch(`/meetings/${requestId}/status`, { status });
            // Ekranı güncellemek için datayı tekrar çekiyoruz
            fetchPostDetails(); 
        } catch (err) {
            alert(err.response?.data?.error || 'Action failed');
        }
    };

    if (loading) return <div className="min-h-screen bg-gray-50 pt-20 text-center">Loading...</div>;
    if (!post) return <div className="min-h-screen bg-gray-50 pt-20 text-center text-red-600">{error}</div>;

    const isOwner = user?.id === post.user_id;

    return (
        <div className="min-h-screen bg-gray-50">
            <Navbar />
            <div className="max-w-4xl mx-auto py-10 px-4 sm:px-6 lg:px-8">
                
                {/* Post Detay Kartı */}
                <div className="bg-white shadow-lg rounded-2xl p-8 mb-8 border border-gray-100">
                    <div className="flex justify-between items-start mb-6 border-b border-gray-100 pb-6">
                        <div>
                            <h1 className="text-3xl font-extrabold text-gray-900 mb-2">{post.title}</h1>
                            <p className="text-sm text-gray-500">Posted by: {post.email} ({post.role})</p>
                        </div>
                        <span className="px-4 py-2 text-sm font-bold rounded-full bg-blue-100 text-blue-800 uppercase tracking-wide">
                            {post.status}
                        </span>
                    </div>

                    <div className="prose max-w-none text-gray-700 mb-8 whitespace-pre-wrap">
                        {post.description}
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 bg-gray-50 p-4 rounded-xl text-sm">
                        <div><span className="block text-gray-500 font-medium mb-1">Domain</span><span className="font-bold">{post.domain}</span></div>
                        <div><span className="block text-gray-500 font-medium mb-1">City</span><span className="font-bold">{post.city}</span></div>
                        <div><span className="block text-gray-500 font-medium mb-1">Expertise Needed</span><span className="font-bold">{post.expertise}</span></div>
                        <div><span className="block text-gray-500 font-medium mb-1">Project Stage</span><span className="font-bold">{post.stage}</span></div>
                    </div>
                </div>

                {/* SENARYO: Başkasının postuysa ve aktifse Meeting Request formu göster */}
                {!isOwner && post.status === 'active' && (
                    <div className="bg-white shadow-lg rounded-2xl p-8 border border-gray-100">
                        <h2 className="text-xl font-bold text-gray-900 mb-4">Express Interest & Request Meeting</h2>
                        
                        {error && <div className="mb-4 p-3 bg-red-100 text-red-700 rounded-lg text-sm">{error}</div>}
                        {requestSuccess && <div className="mb-4 p-4 bg-green-50 text-green-800 rounded-lg font-medium border border-green-200">Meeting request sent successfully! The post owner will contact you.</div>}

                        <form onSubmit={handleSendRequest} className="space-y-6">
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">Proposed Time Slots</label>
                                <textarea 
                                    required rows="3"
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                    placeholder="e.g. I am available next Monday and Tuesday afternoon via Zoom."
                                    value={proposedTimes}
                                    onChange={(e) => setProposedTimes(e.target.value)}
                                />
                            </div>
                            
                            {/* NDA (Non-Disclosure Agreement) Checkbox */}
                            <div className="flex items-start bg-gray-50 p-4 rounded-lg border border-gray-200">
                                <div className="flex items-center h-5">
                                    <input 
                                        type="checkbox" required
                                        className="w-5 h-5 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                                        checked={ndaAccepted}
                                        onChange={(e) => setNdaAccepted(e.target.checked)}
                                    />
                                </div>
                                <div className="ml-3 text-sm">
                                    <label className="font-medium text-gray-900">I accept the Non-Disclosure Agreement (NDA)</label>
                                    <p className="text-gray-500 mt-1 text-xs">By checking this box, I agree to keep all project details strictly confidential and not share them outside this platform.</p>
                                </div>
                            </div>

                            <button type="submit" className="w-full bg-blue-600 text-white px-4 py-3 rounded-lg font-bold hover:bg-blue-700 transition-colors shadow-md">
                                Send Meeting Request
                            </button>
                        </form>
                    </div>
                )}

                {/* SENARYO: Kendi postuysa Gelen Talepleri (Meeting Requests) göster */}
                {isOwner && (
                    <div className="mt-8">
                        <h2 className="text-xl font-bold text-gray-900 mb-4">Incoming Meeting Requests ({meetingRequests.length})</h2>
                        {meetingRequests.length === 0 ? (
                            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 text-center text-gray-500">
                                No meeting requests yet.
                            </div>
                        ) : (
                            <div className="space-y-4">
                                {meetingRequests.map(req => (
                                    <div key={req.id} className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                                        <div className="flex-1">
                                            <p className="font-bold text-gray-900">{req.requester_email} <span className="text-xs font-normal px-2 py-1 bg-gray-100 rounded-full ml-2">{req.requester_role}</span></p>
                                            <p className="text-sm text-gray-600 mt-2"><span className="font-semibold text-gray-700">Proposed Times:</span> {req.proposed_times}</p>
                                            <div className="mt-2 text-xs">
                                                <span className="font-semibold text-gray-500">Status: </span>
                                                <span className={`uppercase font-bold ${req.status === 'pending' ? 'text-yellow-600' : req.status === 'accepted' ? 'text-green-600' : 'text-red-600'}`}>{req.status}</span>
                                                {req.nda_accepted && <span className="ml-4 text-blue-600 font-semibold">✓ NDA Accepted</span>}
                                            </div>
                                        </div>
                                        
                                        {req.status === 'pending' && (
                                            <div className="flex gap-2 w-full md:w-auto">
                                                <button onClick={() => handleMeetingStatus(req.id, 'declined')} className="flex-1 md:flex-none px-4 py-2 border border-red-200 text-red-600 hover:bg-red-50 rounded-lg font-medium transition-colors">
                                                    Decline
                                                </button>
                                                <button onClick={() => handleMeetingStatus(req.id, 'accepted')} className="flex-1 md:flex-none px-4 py-2 bg-green-600 text-white hover:bg-green-700 rounded-lg font-medium transition-colors shadow-sm">
                                                    Accept
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}