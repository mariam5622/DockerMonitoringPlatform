import { Link, Navigate } from "react-router-dom";
import React, { useContext, useState } from "react";
import axios from "axios";
import { UserContext } from "../UserContext.jsx";

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [redirect, setRedirect] = useState(false);
  const { setUser } = useContext(UserContext);

  async function handleLoginSubmit(ev) {
    ev.preventDefault();
    try {
      const { data } = await axios.post('http://localhost:8080/api/users/login', { email, password });
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      setUser(data.user);
      alert("Verification code was sent to your phone. Please verify to login.");
      setRedirect(true);
    } catch (error) {
      console.error("Login failed:", error.response ? error.response.data : error.message);
      alert("Login failed. Please try again.");
    }
  }

  if (redirect) {

//  return <Navigate to={"/verify-phone-second"}></Navigate>

     return <Navigate to={"/profile/containers"} />;
  }

  return (
    <div className="flex items-center justify-center min-h-screen bg-white dark:bg-[#091026] px-4">
      <div className="w-89 max-w-full sm:max-w-md lg:max-w-4xl bg-white rounded-lg lg:shadow-lg p-6 sm:p-8 lg:p-10">
        <h1 className="text-2xl sm:text-3xl font-semibold text-center mb-4 text-black ">Login</h1>
        <form className="flex flex-col gap-4 text-black max-w-md mx-auto" onSubmit={handleLoginSubmit}>
          <input
            type="email"
            className="w-full border border-gray-500 p-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="JohnDoe@example.com"
            value={email}
            onChange={(ev) => setEmail(ev.target.value)}
          />
          <input
            type="password"
            className="w-full border border-gray-500 p-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Password"
            value={password}
            onChange={(ev) => setPassword(ev.target.value)}
          />
          <button
            type="submit"
            className="w-full bg-blue-500 text-white p-2 rounded-lg mt-2 hover:bg-blue-600 transition"
          >
            Login
          </button>
          <Link
            className="text-gray-500 text-center hover:text-blue-500 hover:underline text-sm"
            to="/forgot-password"
          >
            Forgot your password?
          </Link>
          <div className="text-center pb-2 text-gray-500 text-sm">
            Don&#39;t have an account yet?{" "}
            <Link className="text-black hover:text-blue-500 hover:underline" to="/register">
              Register now
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}
