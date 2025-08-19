import React from "react";
import "animate.css";
import { Link } from "react-router-dom";

export default function Hero() {
    return (
        <div className="flex flex-col min-h-screen justify-center  items-center text-center px-6
                    bg-gray-20">
            <section className="animate__animated animate__fadeInDown max-w-3xl
                         backdrop-blur-md p-12 rounded-2xl  ">

                <h1 className="text-6xl font-bold text-gray-900 leading-tight tracking-tight">
                    Welcome to
                    <span className="block  bg-clip-text text-blue-900">
            Zeus Stack
          </span>
                </h1>

                <h2 className="text-2xl text-gray-1000 font-light mt-4">
                    The future of Docker management—effortless, secure, and accessible anywhere.                </h2>

                <p className="text-lg text-gray-800 mt-6 leading-relaxed">
                    Build, push, pull, and manage Docker images on your remote server directly from your browser.
                </p>

                <Link to="/register">
                    <button className="mt-8 px-8 py-3 hover:cursor-pointer text-lg font-medium text-white bg-blue-900 rounded-full shadow-md
                             transition duration-300 ease-in-out transform hover:scale-105 hover:bg-blue-900">
                        Get Started →
                    </button>
                </Link>
            </section>
        </div>
    );
}