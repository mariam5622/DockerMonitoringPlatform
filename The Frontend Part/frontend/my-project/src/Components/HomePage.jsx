import React from "react";
import {Link, useNavigate} from "react-router-dom";

const HomePage = () => {
    const navigate = useNavigate();

    return (
        <div className="flex flex-col items-center justify-center min-h-screen bg-gray-100 text-gray-900">
            <h1 className="text-4xl font-bold mb-4">Welcome to Our Platform</h1>
            <p className="text-lg text-gray-600 mb-6">Your all-in-one solution starts here.</p>

            <div className="flex space-x-4">
                <Link
                    to="/profile/dashboard"
                    className="px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition"
                >
                    Go to Dashboard
                </Link>
                <Link
                    to="/about"
                    className="px-6 py-2 bg-gray-700 text-white rounded-lg hover:bg-gray-800 transition"
                >
                    Learn More
                </Link>
            </div>
        </div>
    );
};

export default HomePage;
