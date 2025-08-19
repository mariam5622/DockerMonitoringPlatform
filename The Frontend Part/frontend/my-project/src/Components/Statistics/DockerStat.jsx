import React, { useEffect, useState } from "react";
import axios from "axios";
import { FiTrendingDown, FiTrendingUp } from "react-icons/fi";

export default function DockerStat() {
    const [data, setData] = useState({});
    const [dockerStatus, setDockerStatus] = useState("Checking...");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
    const fetchResources = async () => {
        try {
            setLoading(true);
            setError(null);

            const token = localStorage.getItem('token');

            const response = await axios.get("http://localhost:8080/api/resources", {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            setData(response.data);
            checkDockerLimit(response.data);
        } catch (error) {
            console.error("Error fetching data", error);
            setError("Failed to fetch resources");
        } finally {
            setLoading(false);
        }
    };

    fetchResources();
    const interval = setInterval(fetchResources, 5000);
    return () => clearInterval(interval);
}, []);


    const checkDockerLimit = (stats) => {
        if (stats.error) {
            setDockerStatus(" Docker is not running or installed.");
        } else if (stats.runningContainers > 5) {
            setDockerStatus("High number of running containers. Consider stopping unused ones.");
        } else {
            setDockerStatus(" Your system can handle more Docker images.");
        }
    };

    return (
        <div className="w-full max-w-md mx-auto p-2 relative -top-2">
            {/*<p className="text-lg text-gray-700 font-medium">{dockerStatus}</p>*/}

            <div className="flex flex-col gap-4 ml-2 mt-6">
                {[
                    { label: "Running Containers", value: data.runningContainers, color: "bg-stone-100 dark:border-[#A2ACCD] dark:bg-[#A2ACCD] dark:text-white text-[#132D44]", border: "border-[#7988B7]" },
                    { label: "Total Containers", value: data.totalContainers, color: "bg-stone-100 dark:border-[#A2ACCD] dark:bg-[#A2ACCD] dark:text-white text-[#132D44]", border: "border-[#7988B7]" },
                    { label: "Docker Images", value: data.dockerImages, color: "bg-stone-100 dark:border-[#A2ACCD] dark:bg-[#A2ACCD] dark:text-white text-[#132D44]", border: "border-[#7988B7]" }
                ].map((stat, index) => (
                    <Card
                        key={index}
                        title={stat.label}
                        value={stat.value ?? "Loading..."}
                        pillText={stat.value > 5 ? "High Load" : "Stable"}
                        trend={stat.value > 5 ? "down" : "up"}
                        color={stat.color}
                        border={stat.border}
                    />
                ))}
            </div>
        </div>
    );
}

const Card = ({ title, value, pillText, trend, color, border }) => {
    return (
        <div className={`p-6 rounded-xl shadow-md border ${border} ${color}`}>
            <div className="flex mb-4 items-start justify-between">
                <div>
                    <h3 className="text-sm font-medium">{title}</h3>
                    <p className="text-3xl font-semibold">{value}</p>
                </div>
                <span
                    className={`text-xs flex items-center gap-1 font-medium px-2 py-1 rounded ${
                        trend === "up" ? "bg-green-200 text-green-800" : "bg-red-200 text-red-800"
                    }`}
                >
                    {trend === "up" ? <FiTrendingUp /> : <FiTrendingDown />} {pillText}
                </span>
            </div>
        </div>
    );
};
