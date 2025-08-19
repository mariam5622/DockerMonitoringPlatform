import React, {useState} from 'react';
import {Link} from "react-router-dom";
import PhoneInput from 'react-phone-input-2';
import 'react-phone-input-2/lib/style.css';
import axios from 'axios';



export default function  Register() {

    const [name, setName] = useState('');
    const [lastName, setLastName] = useState('');
    const [email,setEmail] = useState('');
    const [password,setPassword] = useState('');
    const [phone,setPhone] = useState('');
//0str1TbFzxIm8vCb
    async function registerUser(ev) {
        ev.preventDefault();
        try {
            await axios.post("http://localhost:8080/api/users/register", {
                name,
                lastName,
                email,
                password,
                phone,
            });
            alert("User registered successfully.Please check your email to confirm.");
        } catch (e) {
            alert("An error occured while creating user");
        }
    }

    return (
        <div className="flex items-center bg-white dark:bg-[#091026]  justify-center min-h-screen relative">
            <div className="p-6 bg-white w-90 rounded-lg shadow-lg max-w-full sm:max-w-md lg:max-w-4xl ">
                <h1 className="text-2xl font-semibold text-center mb-4 text-black">Register</h1>
                <form className="flex flex-col gap-4 text-black max-w-md mx-auto" onSubmit={registerUser}>
                    <input
                        type="text"
                        className="border border-gray-500 p-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="John"
                        value={name}
                        onChange={ev => setName(ev.target.value)}
                    />
                    <input
                        type="text"
                        className="border border-gray-500 p-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="Doe"
                        value={lastName}
                        onChange={ev => setLastName(ev.target.value)}
                    />
                    <input
                        type="email"
                        className="border border-gray-500 p-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="JohnDoe@example.com"
                        value={email}
                        onChange={ev => setEmail(ev.target.value)}
                    />
                    <input
                        type="password"
                        className="border border-gray-500 p-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="Password"
                        value={password}
                        onChange={ev => setPassword(ev.target.value)}
                    /> 
                    {/* <input
                    type="phone number"
                    className="border border-gray-500 p-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Enter your phone number"
                    value={phone}
                    onChange={ev => setPhone(ev.target.value)}
                /> */}
                  <PhoneInput
    country={"us"}
    value={phone}
    onChange={(phone) => setPhone(phone)}
    inputClass="w-full p-3 border border-gray-300 rounded-lg"
    containerClass="w-full"
/>

                    <button
                        type="submit"
                        className="bg-blue-500 hover:cursor-pointer text-white p-2 rounded-lg mt-4 hover:bg-blue-600 focus:outline-none">
                        Register
                    </button>
                    <div className='text-center py-2 text-gray-500'>
                        Already a member? <Link className='hover:text-blue-500 hover:underline text-black' to={'/login'}>Login</Link>
                    </div>
                </form>
            </div>
        </div>

    );
};


