import { createContext, useEffect, useState } from 'react';
import axios from 'axios';
import { useJwt } from 'react-jwt';

// Create a context
export const UserContext = createContext({});

// Define the context provider component
export function UserContextProvider({ children }) {
  const [user, setUser] = useState(() => {
    const storedUser = localStorage.getItem('user');
    try {
        return storedUser ? JSON.parse(storedUser) : null;
    } catch (e) {
        console.error('Invalid user in localStorage:', e);
        return null;
    }
});

    const [ready, setReady] = useState(false);

   useEffect(() => {
    const fetchUserProfile = async () => {
        const token = localStorage.getItem('token');
        if (!token) return;

        try {
            const response = await fetch('/api/user/profile', {
                headers: { Authorization: `Bearer ${token}` },
            });
            const data = await response.json();
            setUser(data);
        } catch (err) {
            console.error('Failed to fetch user profile:', err);
        }
    };

    fetchUserProfile();
}, []);

    return (
        <UserContext.Provider value={{ user, setUser, ready }}>
            {children}
        </UserContext.Provider>
    );
}
