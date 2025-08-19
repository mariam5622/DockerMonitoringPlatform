import React, { useEffect, useState } from "react";
import axios from "axios";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";

export default function DockerStatsChart() {
    const [data, setData] = useState([]);
    const [noContainers, setNoContainers] = useState(false); 
   useEffect(() => {
    const fetchResources = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await axios.get("http://localhost:8080/api/resources", {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            if (response.data.containerDetails && response.data.containerDetails.length > 0) {
                setNoContainers(false); 

                const timestamp = new Date().toLocaleTimeString();
                const formattedData = response.data.containerDetails.map(container => ({
                    name: `${container.name} (${timestamp})`,
                    cpu: parseFloat(container.cpu.replace("%", "")) || 0,
                    memory: parseFloat(container.memory.split(" ")[0]) || 0
                }));

                setData(prevData => [...prevData.slice(-10), ...formattedData]);
            } else {
                setNoContainers(true); 
                setData([]); 
            }
        } catch (error) {
            console.error("Error fetching data", error);
            setNoContainers(true);
        }
    };



        fetchResources();
        const interval = setInterval(fetchResources, 5000);
        return () => clearInterval(interval);
    }, []);

    return (
        <div className="w-3/4 mt-6 dark:bg-[#132D44] bg-white p-6 rounded-xl shadow-lg h-100 border border-gray-200 dark:border-[#132D44]">
            <h2 className="text-xl font-small text-gray-800 dark:text-white -top-3 relative">Running Containers Stats</h2>

            {noContainers ? (
                <p className="text-gray-500 dark:text-white text-center mt-4">No container running</p>
            ) : (
                <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={data} className="dark:text-black">
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="name" hide={true} />
                        <YAxis />
                        <Tooltip />
                        <Legend />
                        <Line type="monotone" dataKey="cpu" stroke="#8884d8" name="CPU Usage (%)" />
                        <Line type="monotone" dataKey="memory" stroke="#82ca9d" name="Memory Usage (MB)" />
                    </LineChart>
                </ResponsiveContainer>
            )}
        </div>
    );
}
