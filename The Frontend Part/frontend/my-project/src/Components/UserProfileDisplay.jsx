import React, { useState, useContext, useEffect } from 'react';
import { UserContext } from '../UserContext';
import { useNavigate } from 'react-router-dom';
import axios from "axios";

export default function UserProfileDisplay() {
    const { user, setUser } = useContext(UserContext);
    const [formData, setFormData] = useState({ name: '', email: '', password: '', phone: '' });
    const [confirmPassword, setConfirmPassword] = useState('');
    const [passwordValid, setPasswordValid] = useState(true);
    const [showPasswordFields, setShowPasswordFields] = useState(false);
    const [showPhoneNumberField, setShowPhoneNumberField] = useState(false);

    const [otpSent, setOtpSent] = useState(false);
    const [otpCode, setOtpCode] = useState('');
    const [isPhoneVerified, setIsPhoneVerified] = useState(false);

    const navigate = useNavigate();

    useEffect(() => {
        if (user) {
            setFormData({ 
                name: user.name || '', 
                email: user.email || '', 
                password: '', 
                lastName: user.lastName || '', 
                phone: user.phone || '' 
            });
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

const verifyEmail = async (email) => {
    const token = localStorage.getItem('token');  
    try {
        const response = await fetch(
            `http://localhost:8080/api/email/verify?email=${encodeURIComponent(email)}`,
            {
                method: 'GET',
                headers: {
                    'Authorization': `Bearer ${token}`,  
                    'Content-Type': 'application/json',
                }
            }
        );
        const data = await response.json();
        return data.isValid;
    } catch (err) {
        console.error('Error verifying email:', err);
        return false;
    }
};


    // Added Authorization header with Bearer token here:
    const sendOtp = async () => {
        const token = localStorage.getItem('token');
        try {
            const response = await axios.post(
                "http://localhost:8080/api/docker/twilio/send-otp", 
                { phone: user.phone }, 
                { headers: { Authorization: `Bearer ${token}` } }
            );
            if (response.status === 200) {
                alert('OTP sent to your new phone number.');
                setOtpSent(true);
            } else {
                alert('Failed to send OTP');
            }
        } catch (err) {
            alert('Error sending OTP: ' + err.message);
        }
    };

    // Added Authorization header with Bearer token here:
    const verifyOtp = async () => {
        const token = localStorage.getItem('token');
        try {
            const response = await axios.post(
                "http://localhost:8080/api/docker/twilio/verify-otp", 
                {
                    phone: formData.phone,
                    otp: otpCode
                },
                { headers: { Authorization: `Bearer ${token}` } }
            );

            const result = response.data;
            if (response.status === 200 && result.verified) {
                setIsPhoneVerified(true);
                alert('Phone number verified successfully.');
            } else {
                alert('Invalid OTP. Please try again.');
            }
        } catch (err) {
            alert('Error verifying OTP: ' + err.message);
        }
    };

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
                alert("Password must be at least 8 characters long and include lowercase, uppercase, number, and special character.");
                return;
            }
        }

        const isValidEmail = await verifyEmail(formData.email);
        if (!isValidEmail) {
            alert('Invalid email. Please enter a valid one.');
            return;
        }
        if (showPhoneNumberField && !isPhoneVerified) {
            alert('Please verify your new phone number using OTP.');
            return;
        }

        try {
            const response = await fetch('http://localhost:8080/api/users/update', {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`,
                },
                body: JSON.stringify({
                    newName: formData.name,
                    newEmail: formData.email,
                    newPassword: formData.password,
                    newPhone: formData.phone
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
        <div className="flex items-center justify-center min-h-screen bg-blue-50 dark:from-gray-900 dark:to-gray-800 p-4">
            <div className='p-10 bg-white dark:bg-[#1e293b] rounded-2xl shadow-2xl w-full max-w-5xl grid grid-cols-1 md:grid-cols-2 gap-10'>
                <div>
                    <h1 className="text-3xl font-bold text-blue-900 dark:text-white mb-6">User Profile</h1>
                    {user && (
                        <div className="p-6 bg-white dark:bg-gray-800 rounded-lg  text-black dark:text-white space-y-2">
                            <p><strong className='font-medium text-blue-900'>First Name:</strong> {user.name}</p>
                            <p><strong className='font-medium text-blue-900'>Last Name:</strong> {user.lastName}</p>
                            <p><strong className='font-medium text-blue-900'>Email:</strong> {user.email}</p>
                            <p><strong className='font-medium text-blue-900'>Phone:</strong> {user.phone}</p>
                        </div>
                    )}
                </div>

                <form onSubmit={handleSubmit} className="space-y-5">
                    <h2 className="text-xl font-semibold text-blue-900 dark:text-white">Edit Information</h2>
                    <div>
                        <label className="block text-sm font-medium mb-1 text-blue-900 dark:text-white">Name</label>
                        <input
                            type="text"
                            name="name"
                            value={formData.name}
                            onChange={handleChange}
                            className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-black dark:text-white"
                            required
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium mb-1 text-blue-900 dark:text-white">Email</label>
                        <input
                            type="email"
                            name="email"
                            value={formData.email}
                            onChange={handleChange}
                            className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-black dark:text-white"
                            required
                            pattern="^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}$"
                            title="Enter a valid email address (e.g., name@example.com)"
                        />
                    </div>

                  {!showPasswordFields && !showPhoneNumberField ? (
  <div className='grid grid-cols-1 gap-1'>
    <button
      type="button"
      className="text-sm text-blue-700 hover:cursor-pointer underline"
      onClick={() => setShowPasswordFields(true)}
    >
      Change Password
    </button>

    <button
      type="button"
      className="text-sm text-blue-700 hover:cursor-pointer underline"
      onClick={() => setShowPhoneNumberField(true)}
    >
      Change Phone Number
    </button>
  </div>
) : (
  <>
    {showPasswordFields && (
      <>
        <div>
          <label className="block text-sm font-medium mb-1  text-blue-900 dark:text-white">New Password</label>
          <input
            type="password"
            name="password"
            value={formData.password}
            onChange={handleChange}
            className={`w-full p-3 rounded-lg bg-white dark:bg-gray-700 text-black dark:text-white border ${
              formData.password && !passwordValid ? 'border-red-500' : 'border-gray-300 dark:border-gray-600'
            }`}
          />
          {formData.password && !passwordValid && (
            <p className="text-red-500 text-sm mt-1">
              Password must be at least 8 characters and include uppercase, lowercase, number, and special character.
            </p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium mb-1  text-blue-900 dark:text-white">Confirm New Password</label>
          <input
            type="password"
            name="confirmPassword"
            value={confirmPassword}
            onChange={handleChange}
            className={`w-full p-3 rounded-lg bg-white dark:bg-gray-700 text-black dark:text-white border ${
              confirmPassword && confirmPassword !== formData.password ? 'border-red-500' : 'border-gray-300 dark:border-gray-600'
            }`}
          />
          {confirmPassword && confirmPassword !== formData.password && (
            <p className="text-red-500 text-sm mt-1">Passwords do not match</p>
          )}
        </div>

        <button
          type="button"
          className="text-sm hover:cursor-pointer  text-red-500 underline"
          onClick={() => {
            setShowPasswordFields(false);
            setFormData({ ...formData, password: '' });
            setConfirmPassword('');
            setPasswordValid(true);
          }}
        >
          Hide Change Password
        </button>
      </>
    )}

   {showPhoneNumberField && (
  <>
    <div>
      <label className="block text-sm font-medium mb-1 text-blue-900 dark:text-white">New Phone Number</label>
      <input
        type="tel"
        name="phone"
        value={formData.phone || ''}
        onChange={handleChange}
        className="w-full p-3 rounded-lg bg-white dark:bg-gray-700 text-black dark:text-white border border-gray-300 dark:border-gray-600"
        pattern="^\+?\d{10,15}$"
        title="Enter a valid phone number with country code"
      />
    </div>

    {!otpSent && (
      <button
        type="button"
        className="text-sm text-blue-700 hover:cursor-pointer underline"
        onClick={sendOtp}
      >
        Send OTP
      </button>
    )}

    {otpSent && !isPhoneVerified && (
      <>
        <div>
          <label className="block text-sm font-medium mb-1 text-blue-900 dark:text-white">Enter OTP</label>
          <input
            type="text"
            value={otpCode}
            onChange={(e) => setOtpCode(e.target.value)}
            className="w-full p-3 rounded-lg bg-white dark:bg-gray-700 text-black dark:text-white border border-gray-300 dark:border-gray-600"
          />
        </div>
        <button
          type="button"
          className="text-sm text-blue-700 hover:cursor-pointer underline"
          onClick={verifyOtp}
        >
          Verify OTP
        </button>
      </>
    )}

    <button
      type="button"
      className="text-sm hover:cursor-pointer text-red-500 underline"
      onClick={() => {
        setShowPhoneNumberField(false);
        setFormData(prev => ({ ...prev, phone: user.phone || '' }));
        setOtpSent(false);
        setOtpCode('');
        setIsPhoneVerified(false);
      }}
    >
      Hide Change Phone Number
    </button>
  </>
)}

  </>
)}

                    <button
                        type="submit"
                        className="w-full py-3 px-6 hover:cursor-pointer bg-blue-500 text-white font-semibold rounded-lg  hover:bg-blue-400 transition duration-300"
                    >
                        Save Changes
                    </button>
                </form>
            </div>
        </div>
    );
}
