import axios from 'axios';

const api = axios.create({
    baseURL: 'http://localhost:5000/api',
});

// Her request gitmeden önce araya girip token var mı diye bakıyoruz
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
}, (error) => {
    return Promise.reject(error);
});

export default api;