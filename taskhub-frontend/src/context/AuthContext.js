import { createContext, useContext, useState } from 'react';
import api from '../api/axios';

const AuthContext = createContext();

export function AuthProvider({ children }) {
    const [token, setToken] = useState(localStorage.getItem('token'));
    const [user, setUser] = useState(null);

    const login = async (email, password) => {
        const res = await api.post('/login', { email, password });
        const t = res.data.token;
        localStorage.setItem('token', t);
        setToken(t);
        return res.data;
    };

    const register = async (name, email, password) => {
        const res = await api.post('/register', {
            name,
            email,
            password,
            password_confirmation: password,
        });
        return res.data;
    };

    const logout = async () => {
        await api.post('/logout');
        localStorage.removeItem('token');
        setToken(null);
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{ token, user, login, register, logout }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    return useContext(AuthContext);
}