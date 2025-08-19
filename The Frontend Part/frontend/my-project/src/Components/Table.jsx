import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const Table = () => {
    const [containers, setContainers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const navigate = useNavigate();

    const fetchContainers = async () => {
        setLoading(true);
        try {
            const response = await fetch("http://localhost:8080/api/docker/details");
            if (!response.ok) {
                throw new Error("Failed to fetch container data");
            }
            const data = await response.json();
            setContainers(data);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchContainers();
    }, []);

    return (
        <div className="relative top-8 right-4 text-gray-900 max-w-full overflow-auto p-6 bg-white shadow-lg rounded-xl">
            {loading && <p className="text-center text-gray-500">Loading...</p>}
            {error && <p className="text-red-600 text-center">{error}</p>}

            <table className="w-full border-collapse rounded-lg overflow-hidden shadow-md">
                <thead className="bg-gray-100 text-gray-900">
                <tr className="text-left text-sm font-medium">
                    <th className="py-3 px-4">Name</th>
                    <th className="py-3 px-4">Container ID</th>
                    <th className="py-3 px-4">Image</th>
                    {/*<th className="py-3 px-4">Port(s)</th>*/}
                    {/*<th className="py-3 px-4">CPU (%)</th>*/}
                    {/*<th className="py-3 px-4">Memory Usage</th>*/}
                    {/*<th className="py-3 px-4">Memory (%)</th>*/}
                    {/*<th className="py-3 px-4">Disk Read/Write</th>*/}
                    <th className="py-3 px-4 text-center">Actions</th>
                </tr>
                </thead>
                <tbody>
                {containers.map((container) => (
                    <tr key={container.Id} className="hover:bg-gray-50 transition">
                        <td className="py-3 px-4 text-gray-700">{container.Name}</td>
                        <td className="py-3 px-4 text-gray-600 truncate" title={container.Id}>{container.Id}</td>
                        <td className="py-3 px-4 text-gray-700">{container.Image}</td>
                        {/*<td className="py-3 px-4 text-gray-600">{container.Ports}</td>*/}
                        {/*<td className="py-3 px-4 text-gray-700">{container.Cpu}</td>*/}
                        {/*<td className="py-3 px-4 text-gray-700">{container.MemoryUsage}</td>*/}
                        {/*<td className="py-3 px-4 text-gray-700">{container.MemoryPercentage}</td>*/}
                        {/*<td className="py-3 px-4 text-gray-600">{container.DiskReadWrite}</td>*/}
                        <td className="py-3 px-4 text-center">
                            <button className="bg-green-500 text-white px-3 py-1 rounded-lg hover:bg-green-600 transition mx-1">
                                Start
                            </button>
                            <button className="bg-blue-500 text-white px-3 py-1 rounded-lg hover:bg-blue-600 transition mx-1">
                                Stop
                            </button>
                            <button className="bg-red-500 text-white px-3 py-1 rounded-lg hover:bg-red-600 transition mx-1">
                                Delete
                            </button>
                        </td>
                    </tr>
                ))}
                </tbody>
            </table>
        </div>
    );
};

export default Table;
