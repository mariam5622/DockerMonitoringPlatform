import React, {useEffect, useState} from "react";
import axios from "axios";

export default function WorkingTable() {

    const [data, setData] = useState({});
    const [dockerStatus, setDockerStatus] = useState("Checking...");

   
   useEffect(() => {
  const fetchResources = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get("http://localhost:8080/api/resources", {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        }
      });
      setData(response.data);
      checkDockerLimit(response.data);
    } catch (error) {
      console.error("Error fetching data", error);
    }
  };

  fetchResources();

  const interval = setInterval(fetchResources, 5000); // fetch every 5 seconds

  return () => clearInterval(interval); 
}, []);


    const checkDockerLimit = (stats) => {
        if (stats.error) {
            setDockerStatus("❌ Docker is not running or installed.");
        } else if (stats.runningContainers > 5) {
            setDockerStatus("⚠️ High number of running containers. Consider stopping unused ones.");
        } else {
            setDockerStatus("✅ Your system can handle more Docker images.");
        }
    };
    return (
        <>

    <div className="w-full relative -top-4 bg-white  dark:bg-[#091026] p-6 rounded-xl shadow-lg border dark:border-[#4b5883] border-gray-200">
        {data.containerDetails?.length > 0 ? (
            <table className="w-full text-left">
                <thead>
                <tr className="border-b border-gray-300">
                    <th className="py-2 text-sm font-medium dark:text-white text-gray-600">Container Name</th>
                    <th className="py-2 text-sm font-medium dark:text-white text-gray-600">CPU Usage</th>
                    <th className="py-2 text-sm font-medium dark:text-white text-gray-600">Memory Usage</th>
                </tr>
                </thead>
                <tbody>
                {data.containerDetails.map((container, index) => (
                    <tr key={index} className="border-b border-gray-200">
                        <td className="py-2 text-sm dark:text-white text-gray-800">{container.name}</td>
                        <td className="py-2 text-sm dark:text-white text-gray-800">{container.cpu}</td>
                        <td className="py-2 text-sm dark:text-white text-gray-800">{container.memory}</td>
                    </tr>
                ))}
                </tbody>
            </table>
        ) : (
            <p className="text-gray-400">No running containers.</p>
        )}
    </div>
</>
    );
}