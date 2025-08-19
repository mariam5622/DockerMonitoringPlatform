import React, { useState, useContext, useEffect } from 'react';
import { UserContext } from '../UserContext';
import { useNavigate } from 'react-router-dom';

export default function UserProfile() {
    const { user, setUser } = useContext(UserContext);
    const [formData, setFormData] = useState({ name: '', email: '', password: '' });
    const navigate = useNavigate();
    const [confirmPassword, setConfirmPassword] = useState('');
    const [passwordValid, setPasswordValid] = useState(true);

    useEffect(() => {
        if (user) {
            setFormData({ name: user.name || '', email: user.email || '', password: '' });
        }
    }, [user]);

    const handleChange = (e) => {
        const { name, value } = e.target;

        if (name === 'confirmPassword') {
            setConfirmPassword(value);
        } else {
            setFormData(prev => ({ ...prev, [name]: value }));

            if (name === 'password') {
                const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_]).{8,}$/;
                setPasswordValid(passwordRegex.test(value));
            }
        }
    };

    // Email verification with Bearer token auth
    const verifyEmail = async (email) => {
        const token = localStorage.getItem('token');  // get token here
        try {
            const response = await fetch(`http://localhost:8080/api/email/verify?email=${encodeURIComponent(email)}`, {
                headers: {
                    'Authorization': `Bearer ${token}`,  // add bearer token header
                }
            });
            const data = await response.json();
            return data.isValid;
        } catch (err) {
            console.error('An error while verifying:', err);
            return false;
        }
    };

    // Logout with Bearer token auth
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

    // Profile update with Bearer token auth
    const handleSubmit = async (e) => {
        e.preventDefault();
        const token = localStorage.getItem('token');

        if (formData.password) {
            if (formData.password !== confirmPassword) {
                alert("Passwords do not match.");
                return;
            }

            const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_]).{8,}$/;
            if (!passwordRegex.test(formData.password)) {
                alert("Password must be at least 8 characters long and include at least one lowercase letter, one uppercase letter, one number, and one special character.");
                return;
            }
        }

        const isValidEmail = await verifyEmail(formData.email);
        if (!isValidEmail) {
            alert('This email does not appear to be valid. Please enter a valid one.');
            return;
        }

        try {
            const response = await fetch('http://localhost:8080/api/users/update', {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`,  // bearer token added here
                },
                body: JSON.stringify({
                    newName: formData.name,
                    newEmail: formData.email,
                    newPassword: formData.password,
                }),
            });

            if (response.ok) {
                const data = await response.json();
                alert(data.message);
                handleLogout();
            } else {
                const error = await response.text();
                alert('Update failed: ' + error);
            }
        } catch (err) {
            alert('Server error: ' + err.message);
        }
    };

    return (
        <div className="flex items-center bg-white dark:bg-[#091026] justify-center min-h-screen relative">
            <div className='p-6 bg-white rounded-lg shadow-lg max-w-full sm:max-w-md lg:max-w-4xl'>
                <h1 className="text-2xl font-semibold text-center mb-4 text-black">Manage Your Profile</h1>
                <form onSubmit={handleSubmit} className="flex flex-col gap-4 text-black max-w-md mx-auto">
                    <div>
                        <label className="block text-sm font-medium mb-1">Name</label>
                        <input
                            type="text"
                            name="name"
                            value={formData.name}
                            onChange={handleChange}
                            className="border border-gray-500 p-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                            required
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium mb-1">Email</label>
                        <input
                            type="email"
                            name="email"
                            value={formData.email}
                            onChange={handleChange}
                            className="border border-gray-500 p-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                            required
                            pattern="^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$"
                            title="Please enter a valid email address (e.g., name@example.com)"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium mb-1">New Password</label>
                        <input
                            type="password"
                            name="password"
                            value={formData.password}
                            onChange={handleChange}
                            className={`border p-2 rounded-lg focus:outline-none focus:ring-2 ${
                                formData.password && !passwordValid
                                    ? 'border-red-500 focus:ring-red-500'
                                    : 'border-gray-500 focus:ring-blue-500'
                            }`}
                        />
                        {formData.password && !passwordValid && (
                            <p className="text-red-500 text-sm mt-1">
                                Password must be at least 8 characters and include uppercase, lowercase, number, and special character.
                            </p>
                        )}
                    </div>

                    {formData.password && (
                        <div>
                            <label className="block text-sm font-medium mb-1">Re-enter New Password</label>
                            <input
                                type="password"
                                name="confirmPassword"
                                value={confirmPassword}
                                onChange={handleChange}
                                className={`border p-2 rounded-lg focus:outline-none focus:ring-2 ${
                                    confirmPassword && confirmPassword !== formData.password
                                        ? 'border-red-500 focus:ring-red-500'
                                        : 'border-gray-500 focus:ring-blue-500'
                                }`}
                                required
                            />
                            {confirmPassword && confirmPassword !== formData.password && (
                                <p className="text-red-500 text-sm mt-1">Passwords do not match</p>
                            )}
                        </div>
                    )}

                    <button
                        type="submit"
                        className="hover:cursor-pointer bg-blue-500 text-white p-2 rounded-lg hover:bg-blue-600 focus:outline-none"
                    >
                        Update Profile
                    </button>
                </form>
            </div>
        </div>
    );
}
