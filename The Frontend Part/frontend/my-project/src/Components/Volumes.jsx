import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import {
    Search,
    Trash,
} from "lucide-react";

export default function Volumes() {
    const [volumes, setVolumes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [searchQuery, setSearchQuery] = useState("");

    const navigate = useNavigate();

    const fetchVolumes = () => {
        const token = localStorage.getItem('token');
        setLoading(true);

        fetch("http://localhost:8080/api/docker/volumes", {
            headers: {
                'Authorization': `Bearer ${token}`,  // Added bearer token here
                'Content-Type': 'application/json'
            }
        })
        .then(response => {
            if (!response.ok) {
                throw new Error("Failed to fetch volumes data");
            }
            return response.json();
        })
        .then(data => {
            setVolumes(data);
            setLoading(false);
        })
        .catch(err => {
            setError(err.message);
            setLoading(false);
        });
    };

    useEffect(() => {
        fetchVolumes();
    }, []);

    const createNewVolume = async () => {
        const volumeName = prompt("Enter new volume name:");
        if (!volumeName) {
            alert("Volume name is required!");
            return;
        }
        try {
            const token = localStorage.getItem('token');
            const response = await axios.post(
                `http://localhost:8080/api/docker/volumes/create?volumeName=${encodeURIComponent(volumeName)}`, 
                null, 
                {
                    headers: {
                        Authorization: `Bearer ${token}`,  // Bearer token here
                    }
                }
            );
            alert(response.data.message || "Volume created successfully");
            fetchVolumes();
        } catch (error) {
            alert(`Error creating volume: ${error.response?.data?.message || error.message}`);
        }
    };

    const deleteVolume = async (volumeName) => {
        if (!window.confirm(`Are you sure you want to delete volume "${volumeName}"?`)) {
            return;
        }
        try {
            const token = localStorage.getItem('token');
            const response = await axios.delete(
                `http://localhost:8080/api/docker/volumes/remove/${encodeURIComponent(volumeName)}`, 
                {
                    headers: {
                        Authorization: `Bearer ${token}`,  // Bearer token here
                    }
                }
            );
            alert(response.data || "Volume deleted successfully");
            fetchVolumes();
        } catch (error) {
            alert(`Error deleting volume: ${error.response?.data || error.message}`);
        }
    };

    const cloneVolume = async (sourceVolumeName, targetVolumeName) => {
        try {
            const token = localStorage.getItem('token');
            const response = await axios.post(
                `http://localhost:8080/api/docker/volumes/clone`,
                null,
                {
                    headers: {
                        Authorization: `Bearer ${token}`,  // Bearer token here
                    },
                    params: { sourceVolumeName, targetVolumeName }
                }
            );
            alert(response.data || "Volume cloned successfully");
            fetchVolumes();
        } catch (error) {
            alert(`Error cloning volume: ${error.response?.data || error.message}`);
        }
    };

    const filteredVolumes = volumes.filter((volume) =>
        volume.name.toLowerCase().includes(searchQuery.trim().toLowerCase())
    );

    return (
        <div className="p-6">
            <h2 className="text-xl font-semibold text-blue-900 dark:text-blue-400">Volumes</h2>
            <p className="text-sm text-gray-600 dark:text-white mt-1">View, Manage your volumes and inspect their contents.</p>
            <div className="flex items-center gap-4 mt-4">
                <div className="relative flex-1">
                    <Search className="absolute left-2 top-2 text-gray-400" size={16} />
                    <input
                        type="text"
                        placeholder="Search containers by ID..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="pl-8 w-full text-sm h-8 border border-gray-300 rounded-md"
                    />
                </div>

                <div className="flex items-center gap-2">
                    <button
                        className="border bg-blue-500 text-white border-transparent rounded-sm py-2 px-4 hover:bg-blue-400 hover:cursor-pointer"
                        onClick={createNewVolume}
                    >
                        Create
                    </button>
                </div>
            </div>

            <div className="flex items-center gap-4 mt-4">
                <div className="mt-8">
                    <table className="w-full border-collapse table-fixed text-sm">
                        <thead>
                            <tr className="border-b">
                                <th className="py-0.5 px-2 w-1/6 font-semibold">Name</th>
                                <th className="py-0.5 px-2 w-1/6 font-semibold">Driver</th>
                                <th className="py-0.5 px-2 w-1/6 font-semibold">Mount Point</th>
                                <th className="py-0.5 px-2 w-1/6 font-semibold">Created</th>
                                <th className="py-0.5 px-2 w-1/6 font-semibold">Size</th>
                                <th className="py-0.5 px-2 w-1/6 font-semibold">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr><td colSpan="6" className="py-1 px-2 text-center">Loading...</td></tr>
                            ) : error ? (
                                <tr><td colSpan="6" className="py-1 px-2 text-red-500 text-center">{error}</td></tr>
                            ) : (
                                filteredVolumes.map((volume, index) => (
                                    <tr key={index} className="border-b hover:bg-gray-100 dark:hover:bg-[#A2ACCD] hover:cursor-pointer">
                                        <td className="py-0.5 pl-21 break-words w-1/6 overflow-hidden hover:cursor-pointer hover:text-blue-500">{volume.name}</td>
                                        <td className="py-0.5 pl-21 break-words w-1/6 overflow-hidden">{volume.driver}</td>
                                        <td className="py-0.5 pl-14 break-words w-1/6 overflow-hidden">{volume.mountpoint}</td>
                                        <td className="py-0.5 pl-16 break-words w-1/6 overflow-hidden">{volume.creationDate}</td>
                                        <td className="py-0.5 pl-22 break-words w-1/6 overflow-hidden">{volume.size}</td>
                                        <td className="py-1 pt-2.5 pl-16 flex gap-2 w-1/6 relative">
                                            <button
                                                className="bg-transparent dark:text-white hover:cursor-pointer text-black px-2 py-1 rounded"
                                                onClick={() => {
                                                    const newName = prompt("Enter name for the cloned volume:");
                                                    if (newName) {
                                                        cloneVolume(volume.name, newName);
                                                    }
                                                }}
                                            >
                                                🧬
                                            </button>
                                            <button
                                                className="bg-transparent hover:cursor-pointer dark:text-white text-black px-2 py-1 rounded"
                                                onClick={() => deleteVolume(volume.name)}
                                            >
                                                <Trash size={16} />
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
