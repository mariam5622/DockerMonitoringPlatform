import { useState } from "react";
import { Menu, X } from "lucide-react";
import {Outlet} from "react-router-dom";
import  {Link} from "react-router-dom";
import '../App.css';
import { useTheme } from './ThemeContext';
import { useContext } from 'react';
import { UserContext } from '../UserContext';
import { useNavigate } from 'react-router-dom';
import LogoutButton from './LogoutButton';
import { CodeXml } from 'lucide-react';

import ConsoleComponent from "./ConsoleComponent";
export default function NavBarUnLoggedIn() {
    const [isOpen, setIsOpen] = useState(false);

    const toggleMenu = () => setIsOpen(!isOpen);
    const [dropdownOpen, setDropdownOpen] = useState(false);

    const { user, setUser } = useContext(UserContext);
const navigate = useNavigate();

  const [showConsole, setShowConsole] = useState(false);

 
        const { theme, setTheme } = useTheme();

    
    return (
        <div>
        <nav className="bg-white dark:bg-[#091026] dark:text-white text-black fixed top-0 w-full z-50 shadow-md">
            <div className="container mx-auto px-6 lg:px-12">
                <div className="flex items-center justify-between h-14">
<Link
  to="/home"
  className="text-xl sm:text-2xl lg:text-3xl text-blue-900 dark:text-white font-bold flex"
>
  ZeusStack
</Link>



                    <ul className="hidden md:flex space-x-6 text-sm font-light">
   
    {user ? (
    <div className="hidden md:flex items-center relative left-166 space-x-3.5 ">
        
    <div>
      <button
        className="bg-transparent dark:text-gray-100 text-gray-800 px-4 py-2 rounded hover:text-gray-400 hover:cursor-pointer relative -right-5 transition"
        onClick={() => setShowConsole(true)}
      >

        <CodeXml size={20}/>
        {/* Open Console */}
      </button>

      {showConsole && (
        <div className="fixed inset-0 bg-transparent bg-opacity-70 flex justify-center items-center z-50">
          <ConsoleComponent onClose={() => setShowConsole(false)} />
        </div>
      )}
    </div>



        <button
            onClick={() => setDropdownOpen(!dropdownOpen)}
            className="w-8 h-8 hover:cursor-pointer flex items-center justify-center rounded-full bg-blue-500 text-white font-semibold focus:outline-none"
        >

             
  
            {user.name?.charAt(0).toUpperCase()}
        </button>

        {dropdownOpen && (
            <div className="absolute top-10 right-0 mt-2 w-50 bg-white border border-gray-200 dark:border-[#7988B7] rounded shadow-md z-50 dark:text-black dark:bg-blue-100">
                <ul className="py-2">
                
                    <li>
<div className="text-center my-2">
  <div className="w-20 h-20 mx-auto flex items-center justify-center rounded-full bg-blue-500 text-white text-3xl font-semibold focus:outline-none">
   
  
   
    {user.name?.charAt(0).toUpperCase()}
  </div>
  <div className="mt-3 text-xl">
    Hello {user.name}
  </div>
  <hr className="mt-2 border-t border-gray-300 w-full mx-auto" />
</div>

                                 <div className="w-full text-left px-4 py-2 text-sm bg-white hover:bg-gray-100 font-normal  text-red-600 dark:text-blue-900 dark:font-medium dark:hover:cursor-pointer dark:border-[#7988B7] dark:hover:bg-[#A2ACCD] dark:bg-blue-100" >
                                     <LogoutButton/>
                                </div>
                        <button
    onClick={() => {
        setDropdownOpen(false);
        navigate('/profile');
    }}
    className="w-full text-left px-4 py-2 text-sm bg-white font-normal dark:text-blue-900 hover:bg-gray-100  text-blue-500  dark:font-medium dark:hover:cursor-pointer dark:hover:bg-[#A2ACCD] dark:bg-blue-100"
>Go to dashboard
</button>
  <button
    onClick={() => {
        setDropdownOpen(false);
        navigate('/profile/userinfotwo');
    }}
    className="w-full text-left px-4 py-2 text-sm bg-white font-normal dark:text-blue-900 hover:bg-gray-100  text-blue-500  dark:font-medium dark:hover:cursor-pointer dark:hover:bg-[#A2ACCD] dark:bg-blue-100"
>
    Manage User Information
</button>

                    </li>
                </ul>
            </div>
        )}
    </div>
) : (
    <ul className="hidden md:flex space-x-6 text-sm font-light">
            <li><Link to="/home" className="hover:text-gray-400 transition">Home</Link></li>

         <li><Link to="/features" className="hover:text-gray-400 transition">Features</Link></li>
    <li><Link to="/about" className="hover:text-gray-400 transition">About</Link></li>
    <li><Link to="/contact" className="hover:text-gray-400 transition">Contact</Link></li>
        <li><Link to="/login">Login</Link></li>
        <li><Link to="/register">Register</Link></li>
    </ul>
)}


</ul>


                    <div className="flex items-center space-x-7.5">
                       
                       

                    
                        
                        {/* <button className="hover:text-gray-400 hover:cursor-pointer transition" onClick={() => setTheme(theme === "dark" ? "light" : "dark")}>
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5}
                                 stroke="currentColor" className="size-4">
                                <path strokeLinecap="round" strokeLinejoin="round"
                                      d="M21.752 15.002A9.72 9.72 0 0 1 18 15.75c-5.385 0-9.75-4.365-9.75-9.75 0-1.33.266-2.597.748-3.752A9.753 9.753 0 0 0 3 11.25C3 16.635 7.365 21 12.75 21a9.753 9.753 0 0 0 9.002-5.998Z"/>
                            </svg>


                        </button> */}

                        <button
  className="z-50 relative p-2 hover:text-gray-400 hover:cursor-pointer  transition"
  onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
>
  <svg
    xmlns="http://www.w3.org/2000/svg"
    fill="none"
    viewBox="0 0 24 24"
    strokeWidth={1.5}
    stroke="currentColor"
    className="size-4"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M21.752 15.002A9.72 9.72 0 0 1 18 15.75c-5.385 0-9.75-4.365-9.75-9.75
      0-1.33.266-2.597.748-3.752A9.753 9.753 0 0 0 3 11.25C3 16.635 7.365 21 12.75 21a9.753
      9.753 0 0 0 9.002-5.998Z"
    />
  </svg>
</button>

                                        {/* mobile */}
                        <button className="md:hidden hover:cursor-pointer" onClick={toggleMenu}>
                            {isOpen ? <X size={24}/> : <Menu size={24}/>}
                        </button>
                    </div>
                </div>
            </div>

            {isOpen && (
    <div className="md:hidden bg-white dark:bg-[#091026] absolute top-14 left-0 w-full shadow-md">
        <ul className="flex flex-col items-center space-y-4 py-4 text-sm font-light">
            <li><Link to="/home" onClick={toggleMenu}>Home</Link></li>
           

            {user ? (
                <>
                    <li className="text-blue-600 font-semibold">{user.name}</li>
                    <li>
                       
                        <LogoutButton />

                    </li>
                </>
            ) : (
                <>

                
                    <li><Link to="/login" onClick={toggleMenu}>Login</Link></li>
                    <li><Link to="/register" onClick={toggleMenu}>Register</Link></li>
                </>
            )}
        </ul>
    </div>
)}

        </nav>
    <Outlet /> 
        </div>
    );
}
