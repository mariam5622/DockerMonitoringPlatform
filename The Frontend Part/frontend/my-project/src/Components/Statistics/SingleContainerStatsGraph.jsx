"use client";

import React, { useEffect, useState } from "react";
import axios from "axios";
import { XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Line, LineChart, Legend } from "recharts";

const fetchSingleContainerStats = async (containerId) => {
  try {
    const response = await axios.get(`http://localhost:8080/api/resources/${containerId}`);
    
    if (response.data) {
      const cpu = response.data.cpu ? parseFloat(response.data.cpu.replace("%", "")) || 0 : 0;
      const memoryUsed = response.data.memory_used 
        ? parseFloat(response.data.memory_used.replace(/[^\d.]/g, "")) || 0 
        : 0;
      const memoryLimit = response.data.memory_limit 
        ? parseFloat(response.data.memory_limit.replace(/[^\d.]/g, "")) || 0 
        : 0;
      
      return {
        stats: [
          {
            name: response.data.name,
            cpu: cpu,
            memoryUsed: memoryUsed,
            memoryLimit: memoryLimit,
            networkReceived: parseBytes(response.data.network_received),
            networkSent: parseBytes(response.data.network_sent),
            diskRead: parseBytes(response.data.disk_read),
            diskWrite: parseBytes(response.data.disk_write),
            pids: parseInt(response.data.pids) || 0,
            timestamp: new Date().toISOString(),
          },
        ],
      };
    }
  } catch (error) {
    console.error("Error fetching container stats", error);
    return null;
  }
};

const parseBytes = (sizeStr) => {
  if (!sizeStr || sizeStr === "0B") return 0;
  const units = { B: 1/1024/1024, KB: 1/1024, MB: 1, MiB: 1, GB: 1024, GiB: 1024 };
  const match = sizeStr.match(/([\d.]+)\s*(\w+)/);
  if (!match) return 0;
  const value = parseFloat(match[1]);
  const unit = match[2];
  return value * (units[unit] || 1); 
};

const SingleContainerStatsGraph = ({ containerId }) => {
  const [containerStats, setContainerStats] = useState([]);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      if (!containerId) return;
      setError(null);

      const data = await fetchSingleContainerStats(containerId);
      if (data) {

        if (data.stopped) {
                   setContainerStats([]); 
                   return;
                 }
        setContainerStats((prevStats) => [...prevStats, ...data.stats]);
      } else {
        setError("Failed to fetch container stats.");
      }
    };

    fetchData();
    const interval = setInterval(fetchData, 5000);
    return () => clearInterval(interval);
  }, [containerId]);

  if (error) {
    return <div className="text-red-500">{error}</div>;
  }

  if (containerStats.length === 0) {
    return <div className="text-gray-500">No stats available for this container.</div>;
  }

  return (
    <div className="min-h-screen bg-white dark:bg-[#091026] dark:text-white text-gray-900 flex flex-col  py-12 space-y-12">
      <div className="flex justify-between  items-center gap-8">
         {/* CPU Usage */}
      <Graph title="CPU Usage (%)" data={containerStats} lines={[{ key: "cpu", color: "#8884d8" }]} />

{/* Memory Usage */}
<Graph title="Memory Usage (MB)" data={containerStats} lines={[
  { key: "memoryUsed", color: "#82ca9d", name: "Memory Used" },
  { key: "memoryLimit", color: "#ff6384", name: "Memory Limit" },
]} />
      </div>

     <div className="flex justify-between  items-center gap-8">
         {/* Network Usage */}
      <Graph title="Network (Received vs Sent) (MB)" data={containerStats} lines={[
        { key: "networkReceived", color: "#8884d8", name: "Received" },
        { key: "networkSent", color: "#82ca9d", name: "Sent" },
      ]} />

      {/* Disk I/O */}
      <Graph title="Disk (Read vs Write) (MB)" data={containerStats} lines={[
        { key: "diskRead", color: "#ff7300", name: "Disk Read" },
        { key: "diskWrite", color: "#387908", name: "Disk Write" },
      ]} />
     </div>

      {/* Number of Processes */}
      <Graph title="Number of Processes (PIDs)" data={containerStats} lines={[
        { key: "pids", color: "#a83232" },
      ]} />
    </div>
  );
};

const Graph = ({ title, data, lines }) => (
  <div className="w-full">
    <h2 className="text-xl font-bold text-center mb-4">{title}</h2>
    <ResponsiveContainer width="100%" height={300}>
      <LineChart data={data}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="timestamp" tickFormatter={(time) => new Date(time).toLocaleTimeString()} />
        <YAxis />
        <Tooltip />
        <Legend />
        {lines.map(({ key, color, name }) => (
          <Line key={key} type="monotone" dataKey={key} stroke={color} name={name || key} />
        ))}
      </LineChart>
    </ResponsiveContainer>
  </div>
);

export default SingleContainerStatsGraph;
