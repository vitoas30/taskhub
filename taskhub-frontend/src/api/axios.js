import axios from 'axios';

const vito_api = axios.create({
    baseURL: 'http://127.0.0.1:8080/api',
    headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
    }
});

vito_api.interceptors.request.use((vito_config) => {
    const vito_token = localStorage.getItem('token');
    if (vito_token) {
        vito_config.headers.Authorization = `Bearer ${vito_token}`;
    }
    return vito_config;
});

export default vito_api;