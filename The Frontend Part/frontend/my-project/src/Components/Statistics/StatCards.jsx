import React, { useEffect, useState } from "react";
import { FiTrendingDown, FiTrendingUp } from "react-icons/fi";
import axios from "axios";

const StatCards = () => {
    const [data, setData] = useState({});
    const [dockerStatus, setDockerStatus] = useState("Checking...");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchResources = async () => {
            try {
                // setLoading(true);
                // setError(null);

                const token = localStorage.getItem('token');

                const response = await axios.get("http://localhost:8080/api/resources", {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                });

                setData(response.data);
                checkDockerLimit(response.data);
            } catch (err) {
                // console.error("Error fetching data", err);
                // setError("ailed to fetch resources");
            } finally {
                // setLoading(false);
            }
        };

        fetchResources();
        const interval = setInterval(fetchResources, 5000);
        return () => clearInterval(interval);
    }, []);

    // const checkDockerLimit = (stats) => {
    //     if (stats.error) {
    //         setDockerStatus("Docker is not running or installed.");
    //     } else if (stats.runningContainers > 5) {
    //         setDockerStatus("High number of running containers. Consider stopping unused ones.");
    //     } else {
    //         setDockerStatus("Your system can handle more Docker images.");
    //     }
    // };

    return (
        <>
            {error && <p className="text-red-500">{error}</p>}
            {/* {loading && <p className="text-gray-500">Loading...</p>} */}

            <Card title="CPU Usage" value={data.cpuLoad ? `${data.cpuLoad} %` : "Loading..."} />
            <Card title="Memory Usage" value={data.usedMemory ? `${data.usedMemory} %` : "Loading..."} />
<Card
  title="Disk Usage"
  value={data.diskUsage !== null && data.diskUsage !== undefined ? `${data.diskUsage} %` : "Loading..."}
/>

            {/* <Card title="Docker Status" value={dockerStatus} /> */}
        </>
    );
};

const Card = ({ title, value, pillText, trend, period }) => {
    return (
        <div className="col-span-4 p-4 rounded border border-[#7988B7] dark:border-[#132D44] dark:bg-[#132D44] dark:text-white bg-stone-100 text-black">
            <div className="flex mb-8 items-start justify-between">
                <div>
                    <h3 className="text-[#6779ae] dark:text-gray-200 mb-2 text-sm">{title}</h3>
                    <p className="text-3xl text-[#132D44] dark:text-white font-semibold">{value}</p>
                </div>
            </div>
            {period && <p className="text-xs text-stone-500">{period}</p>}
        </div>
    );
};

export default StatCards;
