"use client";

import React, { useEffect, useState } from "react";
import { FiCpu, FiHardDrive } from "react-icons/fi"; 
import {
    XAxis,
    YAxis,
    Tooltip,
    ResponsiveContainer,
    CartesianGrid,
    Line,
    LineChart,
} from "recharts";
import axios from "axios";

const fetchContainerStats = async () => {
    try {
        const token = localStorage.getItem('token');  
        const response = await axios.get("http://localhost:8080/api/resources", {
            headers: {
                Authorization: `Bearer ${token}`,
            }
        });
        return response.data.containerDetails || [];
    } catch (error) {
        console.error("Error fetching container stats", error);
        return [];
    }
};

const ContainerStatsGraph = () => {
    const [containerStats, setContainerStats] = useState([]);

    useEffect(() => {
        const fetchData = async () => {
            const data = await fetchContainerStats();
            setContainerStats(data);
        };

        fetchData();
        const interval = setInterval(fetchData, 5000); // Refresh every 5 seconds

        return () => clearInterval(interval); 
    }, []);
    return (
        <div className="min-h-screen bg-white text-gray-900 flex flex-col items-center py-12">
            <h1 className="text-4xl font-bold mb-6 text-center text-gray-800">
                Running Container Statistics
            </h1>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-3/4">
                {/* CPU Usage Chart */}
                <div className="bg-white shadow-lg rounded-xl p-6 text-center border border-gray-200">
                    <h3 className="flex items-center gap-1.5 font-medium">
                        <FiCpu /> Container CPU Usage
                    </h3>

                    <div className="h-64 px-4">
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart
                                data={containerStats}
                                margin={{
                                    top: 0,
                                    right: 0,
                                    left: -24,
                                    bottom: 0,
                                }}
                            >
                                <CartesianGrid stroke="#e4e4e7" />
                                <XAxis
                                    dataKey="timestamp" 
                                    axisLine={false}
                                    tickLine={false}
                                    className="text-xs font-bold"
                                />
                                <YAxis className="text-xs font-bold" axisLine={false} tickLine={false} />
                                <Tooltip wrapperClassName="text-sm rounded" labelClassName="text-xs text-stone-500" />
                                <Line
                                    type="monotone"
                                    dataKey="cpuUsage" 
                                    stroke="#18181b"
                                    fill="#18181b"
                                    dot={false}
                                />
                                <Line
                                    type="monotone"
                                    dataKey="maxCpu" 
                                    stroke="#5b21b6"
                                    fill="#5b21b6"
                                    dot={false}
                                />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Memory Usage Chart */}
                <div className="bg-white shadow-lg rounded-xl p-6 text-center border border-gray-200">
                    <h3 className="flex items-center gap-1.5 font-medium">
                        <FiHardDrive /> Container Memory Usage
                    </h3>

                    <div className="h-64 px-4">
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart
                                data={containerStats}
                                margin={{
                                    top: 0,
                                    right: 0,
                                    left: -24,
                                    bottom: 0,
                                }}
                            >
                                <CartesianGrid stroke="#e4e4e7" />
                                <XAxis
                                    dataKey="timestamp" 
                                    axisLine={false}
                                    tickLine={false}
                                    className="text-xs font-bold"
                                />
                                <YAxis className="text-xs font-bold" axisLine={false} tickLine={false} />
                                <Tooltip wrapperClassName="text-sm rounded" labelClassName="text-xs text-stone-500" />
                                <Line
                                    type="monotone"
                                    dataKey="memoryUsage" 
                                    stroke="#18181b"
                                    fill="#18181b"
                                    dot={false}
                                />
                                <Line
                                    type="monotone"
                                    dataKey="maxMemory"
                                    stroke="#5b21b6"
                                    fill="#5b21b6"
                                    dot={false}
                                />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>

            <h2 className="text-2xl font-bold mt-10 text-gray-800">Running Containers</h2>

            <div className="w-3/4 mt-6 bg-white p-6 rounded-xl shadow-lg border border-gray-200">
                {containerStats.length > 0 ? (
                    <table className="w-full text-left">
                        <thead>
                        <tr className="border-b border-gray-300">
                            <th className="py-2 text-sm font-medium text-gray-600">Container Name</th>
                            <th className="py-2 text-sm font-medium text-gray-600">CPU Usage</th>
                            <th className="py-2 text-sm font-medium text-gray-600">Memory Usage</th>
                        </tr>
                        </thead>
                        <tbody>
                        {containerStats.map((container, index) => (
                            <tr key={index} className="border-b border-gray-200">
                                <td className="py-2 text-sm text-gray-800">{container.name}</td>
                                <td className="py-2 text-sm text-gray-800">{container.cpu}</td>
                                <td className="py-2 text-sm text-gray-800">{container.memory}</td>
                            </tr>
                        ))}
                        </tbody>
                    </table>
                ) : (
                    <p className="text-gray-400">No running containers.</p>
                )}
            </div>
        </div>
    );
};

export default ContainerStatsGraph;
