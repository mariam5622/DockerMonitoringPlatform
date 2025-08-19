import React from "react";
import { FaTwitter, FaGithub, FaLinkedin, FaEnvelope } from "react-icons/fa";

export default function Footer() {
    return (

        <footer className="relative text-gray-900 py-20">

            <div className="border-t border-gray-400 mt-16 opacity-50 mb-8"></div>

            <div className="max-w-7xl mx-auto px-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-12">

                    <div>
                        <h2 className="text-4xl font-bold text-gray-900">Zeus Stack</h2>
                        <p className="text-gray-700 mt-4 leading-relaxed">
                            The future of Docker container management—secure, effortless, and available anywhere.
                        </p>
                    </div>

                    <div className="flex flex-col space-y-4">
                        <h3 className="text-lg font-semibold text-gray-800">Quick Links</h3>
                        <a href="/about" className="text-gray-700 hover:text-gray-900 transition duration-300">About
                            Us</a>
                        <a href="/features"
                           className="text-gray-700 hover:text-gray-900 transition duration-300">Features</a>
                        <a href="/pricing"
                           className="text-gray-700 hover:text-gray-900 transition duration-300">Pricing</a>
                        <a href="/contact"
                           className="text-gray-700 hover:text-gray-900 transition duration-300">Contact</a>
                    </div>

                    <div>
                        <h3 className="text-lg font-semibold text-gray-800">Stay Updated</h3>
                        <p className="text-gray-700 mt-2">Subscribe to our newsletter for updates and exclusive
                            content.</p>
                        <div className="mt-4 flex">
                            <input
                                type="email"
                                placeholder="Your email"
                                className="px-4 py-2 w-64 bg-white/60 backdrop-blur-md rounded-l-lg border border-gray-300 focus:outline-none"
                            />
                            <button
                                className="px-6 py-2 bg-gray-900 text-white rounded-r-lg hover:bg-gray-800 transition">
                                Subscribe
                            </button>
                        </div>

                        <div className="flex space-x-6 mt-6">
                            <a href="https://twitter.com" target="_blank" rel="noopener noreferrer"
                               className="text-gray-700 text-2xl hover:text-gray-900 transition">
                                <FaTwitter/>
                            </a>
                            <a href="https://github.com" target="_blank" rel="noopener noreferrer"
                               className="text-gray-700 text-2xl hover:text-gray-900 transition">
                                <FaGithub/>
                            </a>
                            <a href="https://linkedin.com" target="_blank" rel="noopener noreferrer"
                               className="text-gray-700 text-2xl hover:text-gray-900 transition">
                                <FaLinkedin/>
                            </a>
                            <a href="mailto:support@dockermanager.com"
                               className="text-gray-700 text-2xl hover:text-gray-900 transition">
                                <FaEnvelope/>
                            </a>
                        </div>
                    </div>
                </div>

                <div className="border-t border-gray-400 mt-16 opacity-50"></div>

                <div className="text-center text-gray-600 text-sm mt-8">
                    © {new Date().getFullYear()} Docker Manager. All rights reserved.
                    <a href="/terms" className="ml-4 hover:text-gray-900 transition">Terms</a> •
                    <a href="/privacy" className="ml-4 hover:text-gray-900 transition">Privacy</a>
                </div>
            </div>
        </footer>
    );
}
