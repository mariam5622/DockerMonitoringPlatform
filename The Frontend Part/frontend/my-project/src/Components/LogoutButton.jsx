import { useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { UserContext } from '../UserContext.jsx';

function LogoutButton() {
    const { setUser } = useContext(UserContext);
    const navigate = useNavigate();

    const handleLogout = async () => {
        const token = localStorage.getItem('token');

        try {
            await fetch('http://localhost:8080/api/users/logout', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json',
                },
            });
        } catch (e) {
            console.warn('Logout failed, proceeding anyway.');
        }

        localStorage.removeItem('token');
        localStorage.removeItem('user');
        setUser(null);
        navigate('/login');
    };

    return (
        <button onClick={handleLogout} className="text-red-600 hover: cursor-pointer">
            Logout
        </button>
    );
}

export default LogoutButton;
