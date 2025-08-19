import React from "react";
import { Server, Upload, Download, ShieldCheck } from "lucide-react";

export default function Features() {
    const features = [
        {
            icon: <Server size={32} className="text-gray-900" />,
            title: "Manage Containers",
            description: "Deploy, start, stop, and monitor your Docker containers effortlessly.",
        },
        {
            icon: <Upload size={32} className="text-gray-900" />,
            title: "Push Images",
            description: "Push your Docker images to remote repositories with ease.",
        },
        {
            icon: <Download size={32} className="text-gray-900" />,
            title: "Pull Images",
            description: "Fetch and pull images from Docker Hub or private registries instantly.",
        },
        {
            icon: <ShieldCheck size={32} className="text-gray-900" />,
            title: "Secure & Reliable",
            description: "Built with security best practices to protect your containerized applications.",
        },
    ];

    return (
        <div className="py-20 bg-gray-100 text-center">
            <h2 className="text-4xl font-bold text-gray-900 mb-12">Why Choose Docker Manager?</h2>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 max-w-6xl mx-auto px-6">
                {features.map((feature, index) => (
                    <div
                        key={index}
                        className="bg-white/50 backdrop-blur-md p-8 rounded-2xl shadow-lg border border-white/40
                       transition transform hover:scale-105 hover:shadow-xl"
                    >
                        <div className="mb-4">{feature.icon}</div>
                        <h3 className="text-xl font-semibold text-gray-900">{feature.title}</h3>
                        <p className="text-gray-600 mt-2">{feature.description}</p>
                    </div>
                ))}
            </div>
        </div>
    );
}
