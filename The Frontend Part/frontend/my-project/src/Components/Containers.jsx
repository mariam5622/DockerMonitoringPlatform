import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import ContainerDetails from "./ContainerDetails";
import ConsoleComponent from "./ConsoleComponent";
import ConsoleModal from "./ConsoleModal";
import {
    Search,
    Play,
    Trash,
    MoreVertical,
    Eye,
    Shield,
    Copy,
    FolderOpen,
    Pause,
    RefreshCw,
    ScanEye
} from "lucide-react";

export default function Containers() {
    const [containers, setContainers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [dropdownOpen, setDropdownOpen] = useState(null);
    const [showRunningOnly, setShowRunningOnly] = useState(false);
    const [searchQuery, setSearchQuery] = useState(""); 
    const [selectedTab, setSelectedTab] = useState("Dashboard");
    const [subViewData, setSubViewData] = useState(null); 
    const [selectedContainerId, setSelectedContainerId] = useState(null);
    const [showConsole, setShowConsole] = useState(false);

    const [snapshotName, setSnapshotName] = useState("");
    const [isModalOpen, setIsModalOpen] = useState(false); 
    const [containerToSnapshot, setContainerToSnapshot] = useState(null); 
    const [csrfToken, setCsrfToken] = useState(null);

    // Helper to get auth headers for all requests
    const getAuthHeaders = () => ({
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('token')}`
    });

    const fetchContainers = () => {
        setLoading(true);
        fetch("http://localhost:8080/api/docker/details", {
            method: 'GET', 
            headers: getAuthHeaders()
        })
        .then((response) => {
            if (!response.ok) {
                throw new Error("Failed to fetch container data");
            }
            return response.json();
        })
        .then((data) => {
            setContainers(data);
            setLoading(false);
        })
        .catch((err) => {
            setError(err.message);
            setLoading(false);
        });
    };

    useEffect(() => {
        fetchContainers();
    }, []);

    const handleContainerClick = (containerId) => {
        setSelectedContainerId(containerId);
        console.log(containerId);
    };

    const handleStartContainer = async (containerId) => {
        try {
            const response = await axios.post(
                "http://localhost:8080/api/docker/start",
                { containerId },
                { headers: getAuthHeaders() }
            );
            alert(response.data.message || "Container started successfully!");
            fetchContainers(); 
        } catch (error) {
            console.error("Error starting container:", error);
            alert(`Error starting container: ${error.response?.data?.message || error.message}`);
        }
    };

    const handleRestartContainer = async (containerId) => {
        try {
            const response = await axios.post(
                "http://localhost:8080/api/docker/restart",
                { containerId },
                { headers: getAuthHeaders() }
            );
            alert(response.data.message || "Container restarted successfully!");
            fetchContainers();
        } catch (error) {
            alert(`Error restarting container: ${error.response?.data?.message || error.message}`);
        }
    };

    const handleStopContainer = async (containerId) => {
        try {
            const response = await axios.post(
                "http://localhost:8080/api/docker/stop",
                { containerId },
                { headers: getAuthHeaders() }
            );
            alert(response.data.message || "Container stopped successfully!");
            fetchContainers();
        } catch (error) {
            alert(`Error stopping container: ${error.response?.data?.message || error.message}`);
        }
    };

    const handleDeleteContainer = async (containerId) => {
        if (!window.confirm(`Are you sure you want to delete container ${containerId}?`)) return;
        try {
            const response = await fetch(`http://localhost:8080/api/docker/delete/${containerId}`, {
                method: "DELETE",
                headers: getAuthHeaders()
            });
            const text = await response.text();
            alert(text);
            fetchContainers();
        } catch (error) {
            alert("Failed to delete container.");
        }
    };

    const fetchLogs = (containerId) => {
        const eventSource = new EventSource(`http://localhost:8080/api/docker/logs/${containerId}`);
        eventSource.onmessage = function (event) {
            const logLine = event.data;
            console.log(logLine);
        };
        eventSource.onerror = function (error) {
            console.error("Error receiving logs:", error);
            eventSource.close();
        };
    };

    const truncateText = (text = '', length = 20) => {
        return text.length > length ? text.substring(0, length) + "..." : text;
    };

    const filteredContainers = containers
        .filter((container) => !showRunningOnly || container.Status.startsWith("Up")) 
        .filter((container) => container.Id.toLowerCase().includes(searchQuery.trim().toLowerCase())); 

    const handleCloneContainer = async (containerId) => {
        try {
            const response = await axios.post(
                "http://localhost:8080/api/docker/clone",
                { containerId },
                { headers: getAuthHeaders() }
            );
            alert(`${response.data.message || response.data}`);
        } catch (error) {
            alert(`Failed to clone container: ${error.response?.data?.message || error.response?.data || error.message}`);
        }
    };

    // Your rendering logic below (unchanged)

    return (
        selectedContainerId !== null ? (
            <ContainerDetails containerId={selectedContainerId} />
        ) : (
            <div className="p-6">
                <h2 className="text-xl text-blue-900 font-semibold dark:text-blue-400">Containers</h2>
                <p className="text-sm text-gray-600 dark:text-white mt-1">View all your running containers and applications.</p>
                <div className="flex items-center gap-4 mt-4">
                    <div className="relative flex-1">
                        <Search className="absolute left-2 top-2 text-gray-400" size={16}/>
                        <input
                            type="text"
                            placeholder="Search containers by ID..."
                            value={searchQuery} 
                            onChange={(e) => setSearchQuery(e.target.value)} 
                            className="pl-8 w-full text-sm h-8 border border-gray-300 rounded-md"
                        />
                    </div>
                    <div className="flex items-center gap-2">
                        <input
                            type="checkbox"
                            id="running-containers"
                            className="toggle hover:cursor-pointer"
                            checked={showRunningOnly} 
                            onChange={() => setShowRunningOnly(!showRunningOnly)} 
                        />
                        <label htmlFor="running-containers" className="text-sm dark:text-white text-gray-700">Only show running containers</label>
                    </div>
                </div>
                <div className="mt-8">
                    <table className="w-full border-collapse table-fixed text-sm">
                        <thead>
                        <tr className="border-b">
                            <th className="py-0.5 px-2 w-1/6 font-semibold">Name</th>
                            <th className="py-0.5 px-2 w-1/6 font-semibold">Container ID</th>
                            <th className="py-0.5 px-2 w-1/6 font-semibold">Image</th>
                            <th className="py-0.5 px-2 w-1/6 font-semibold">Status</th>
                            <th className="py-0.5 px-2 w-1/6 font-semibold">Ports</th>
                            <th className="py-0.5 px-2 w-1/6 font-semibold">Actions</th>
                        </tr>
                        </thead>
                        <tbody>
                        {loading ? (
                            <tr><td colSpan="6" className="py-1 px-2 text-center">Loading...</td></tr>
                        ) : error ? (
                            <tr><td colSpan="6" className="py-1 px-2 text-red-500 text-center">{error}</td></tr>
                        ) : (
                            filteredContainers.map((container) => (
                                <tr key={container.Id} className="border-b hover:bg-gray-100 dark:hover:bg-[#A2ACCD] hover:cursor-pointer">
                                    <td
                                        className="py-0.5 px-2 break-words w-1/6 overflow-hidden hover:cursor-pointer hover:text-blue-500"
                                        onClick={() => handleContainerClick(container.Id)}
                                    >
                                        {truncateText(container.Name)}
                                    </td>
                                    <td className="py-0.5 px-2 break-words w-1/6 overflow-hidden">{truncateText(container.Id)}</td>
                                    <td className="py-0.5 px-2 break-words w-1/6 overflow-hidden">{truncateText(container.Image)}</td>
                                    <td className="py-0.5 px-2 break-words w-1/6 overflow-hidden">{truncateText(container.Status)}</td>
                                    <td className="py-0.5 px-2 break-words w-1/6 overflow-hidden pl-18">
                                        {container.Ports.length > 0
                                            ? container.Ports.map(port => {
                                                const containerPort = port.ContainerPort.split('/')[0]; 
                                                return (
                                                    <span
                                                        key={port.HostPort}
                                                        title={`${port.HostIp}:${port.HostPort} -> ${port.ContainerPort}`}
                                                    >
                                                        {`${port.HostPort}:${containerPort}`}  
                                                    </span>
                                                );
                                            })
                                            : "N/A"
                                        }
                                    </td>
                                    <td className="py-1 px-2 flex gap-2 w-1/6 relative">
                                        <button
                                            onClick={() => handleStartContainer(container.Id)}
                                            className={`bg-transparent dark:text-white hover:cursor-pointer text-black px-2 py-1 rounded ${
                                                container.Status.startsWith("Up") ? "opacity-50 cursor-not-allowed" : ""
                                            }`}
                                            disabled={container.Status.startsWith("Up")}
                                        >
                                            <Play size={16}/>
                                        </button>
                                        <button
                                            onClick={() => setDropdownOpen(dropdownOpen === container.Id ? null : container.Id)}
                                            className="bg-transparent dark:text-white text-black px-2 py-1 hover:cursor-pointer rounded"
                                        >
                                            <MoreVertical size={16}/>
                                        </button>
                                        {dropdownOpen === container.Id && (
                                            <div className="absolute dark:text-white dark:bg-[#7988B7] dark:border-[#7988B7] bottom-full right-0 mt-1 bg-white shadow-md rounded-md w-48 z-50 border border-gray-300">
                                                <button
                                                    className="flex items-center gap-2 px-4 py-2 w-full hover:cursor-pointer dark:hover:bg-[#A2ACCD] dark:text-white text-gray-800 hover:bg-gray-100"
                                                    onClick={() => handleContainerClick(container.Id)}
                                                >
                                                    <Eye size={16}/> Inspect
                                                </button>
                                                {/* <button
                                                    className="flex items-center gap-2 px-4 py-2 w-full hover:cursor-pointer dark:hover:bg-[#A2ACCD] dark:text-white text-gray-800 hover:bg-gray-100"
                                                    onClick={() => {
                                                        setContainerToSnapshot(container.Id);
                                                        setIsModalOpen(true);
                                                    }}
                                                >
                                                    <ScanEye size={16}/> Snapshot
                                                </button> */}
                                                {isModalOpen && (
                                                    <div className="fixed inset-0 flex items-center justify-center z-50 bg-transparent bg-opacity-50">
                                                        <div className="bg-white dark:bg-[#091026] p-6 rounded-md shadow-lg w-96">
                                                            <h3 className="text-lg text-gray-900 dark:text-white font-semibold mb-4">Enter Snapshot Name</h3>
                                                            <input
                                                                type="text"
                                                                placeholder="Snapshot Name"
                                                                value={snapshotName}
                                                                onChange={(e) => setSnapshotName(e.target.value)}
                                                                className="w-full dark:text-white text-gray-900 pl-2 h-8 border border-gray-300 rounded-md mb-4"
                                                            />
                                                            <div className="flex justify-end gap-2">
                                                                <button
                                                                    onClick={() => setIsModalOpen(false)}
                                                                    className="bg-gray-400 hover:cursor-pointer px-4 py-2 rounded-md"
                                                                >
                                                                    Cancel
                                                                </button>
                                                                <button
                                                                    onClick={handleSnapshot}
                                                                    className="bg-blue-500 hover:cursor-pointer text-white px-4 py-2 rounded-md"
                                                                >
                                                                    Take Snapshot
                                                                </button>
                                                            </div>
                                                        </div>
                                                    </div>
                                                )}
                                                <button
                                                    className={`flex items-center gap-2 px-4 py-2 w-full hover:cursor-pointer dark:hover:bg-[#A2ACCD] dark:text-white text-gray-800 hover:bg-gray-100 ${!container.Status.startsWith("Up") ? "opacity-50 cursor-not-allowed" : ""}`}
                                                    onClick={() => handleStopContainer(container.Id)}
                                                    disabled={!container.Status.startsWith("Up")}
                                                >
                                                    <Pause size={16}/> Stop
                                                </button>
                                                <button
                                                    className={`flex items-center gap-2 px-4 py-2 w-full hover:cursor-pointer dark:hover:bg-[#A2ACCD] dark:text-white text-gray-800 hover:bg-gray-100 ${!container.Status.startsWith("Up") ? "opacity-50 cursor-not-allowed" : ""}`}
                                                    onClick={() => handleRestartContainer(container.Id)}
                                                    disabled={!container.Status.startsWith("Up")}
                                                >
                                                    <RefreshCw size={16}/> Restart
                                                </button>
                                                <button
                                                    className="flex items-center gap-2 px-4 py-2 w-full hover:cursor-pointer dark:hover:bg-[#A2ACCD] dark:text-white text-gray-800 hover:bg-gray-100"
                                                    onClick={() => handleCloneContainer(container.Id)}
                                                >
                                                    🧬 Clone
                                                </button>
                                                <button
                                                    className="flex items-center gap-2 px-4 py-2 dark:hover:bg-[#A2ACCD] dark:text-white w-full hover:cursor-pointer text-gray-800 hover:bg-red-50"
                                                    onClick={() => handleDeleteContainer(container.Id)}
                                                >
                                                    <Trash className="text-red-500" size={16}/> Delete
                                                </button>
                                            </div>
                                        )}
                                        <button
                                            onClick={() => handleDeleteContainer(container.Id)}
                                            className="bg-transparent hover:cursor-pointer dark:text-white text-black px-2 py-1 rounded"
                                        >
                                            <Trash size={16}/>
                                        </button>
                                    </td>
                                </tr>
                            ))
                        )}
                        </tbody>
                    </table>
                </div>
            </div>
        )
    );
}
