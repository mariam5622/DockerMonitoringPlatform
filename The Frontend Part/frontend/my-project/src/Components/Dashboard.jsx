import React, { useState, useEffect } from "react";
import {
    Container, Boxes, Wrench, HardDrive, LayoutDashboard, Layers2,Network, CloudDownload
} from "lucide-react";
import Containers from "./Containers.jsx";
import Images from "./Images.jsx";
import StatisticsDash from "./Statistics/StatisticsDash.jsx";
import Volumes from "./Volumes.jsx";
import ContainerDetails from "./ContainerDetails.jsx"; 
import ComposeHandeling from "./ComposeHandeling.jsx";
import { p } from "framer-motion/client";
import DockerNetworkManager from "./DockerNetworkManager.jsx";
import DockerHubSearch from "./DockerHubSearch.jsx";

const Dashboard = () => {
    const [isSidebarOpen, setIsSidebarOpen] = useState(true);
    const [selectedTab, setSelectedTab] = useState("Containers");
     const [selectedContainerId, setSelectedContainerId] = useState(null); 

    useEffect(() => {
        console.log("useEffect: Selected Container ID:", selectedContainerId); 
    }, [selectedContainerId]);

    useEffect(() => {
        console.log("useEffect: Selected Tab Changed:", selectedTab); 
    }, [selectedTab]);

    const handleContainerClick = (containerId) => {
        console.log("Container clicked with ID:", containerId); 
        setSelectedContainerId(containerId); 
    };

    const getContent = () => {
        console.log("getContent: Selected Container ID:", selectedContainerId); 
        if (selectedContainerId) {
            return (
                <ContainerDetails
                    containerId={selectedContainerId}
                    key={selectedContainerId} 
                    onBack={() => {
                        setSelectedContainerId(null);
                        console.log("Back clicked, selectedContainerId reset to null");
                    }}
                />
            );
        } else {
            return (
                <Containers
                    onContainerSelect={(id) => {
                        handleContainerClick(id);
                    }}
                />
            );
        }
    };

    const content = {
        "Dashboard": <StatisticsDash />,
        "Containers": getContent(),
        "Images": <Images />,
        "Volumes": <Volumes />,
        "Docker Compose": <ComposeHandeling />,
        "Networks" : <DockerNetworkManager/>,
         "Docker Hub" : <DockerHubSearch/>
    };

    const tabIcons = {
        "Dashboard": <LayoutDashboard size={16} className="mr-1.5 text-gray-800 dark:text-gray-100" />,
        "Containers": <Container size={16} className="mr-1.5 text-gray-800 dark:text-gray-100" />,
        "Images": <Boxes size={16} className="mr-1.5 text-gray-700 dark:text-gray-100" />,
        "Volumes": <HardDrive size={16} className="mr-1.5 text-gray-800 dark:text-gray-100" />,
        "Docker Compose": 
        
        <Layers2 size={16} className="mr-1.5 text-gray-800 dark:text-gray-100" />,
       "Networks" : <Network size={16} className="mr-1.5 text-gray-800 dark:text-gray-100" />,

                "Docker Hub" : <CloudDownload size={16} className="mr-1.5 text-gray-800 dark:text-gray-100"/>,

    };

    return (
        <div className="flex h-[calc(100vh-3.5rem)] bg-blue-50 dark:bg-[#7988B7] overflow-hidden mt-14">
            {/* Sidebar */}
            <aside
    className={`fixed h-[calc(100vh-3.5rem)] bg-white dark:bg-[#091026] shadow-md p-4 transition-all duration-300 ${isSidebarOpen ? 'w-64' : 'w-16'}`}
>
    <button
        className="p-2 bg-gray-100 dark:bg-[#7988B7] hover:cursor-pointer text-black dark:text-white rounded-full mb-4 w-10 h-10 flex items-center justify-center"
        onClick={() => setIsSidebarOpen(!isSidebarOpen)}
    >
        {isSidebarOpen ? "←" : "→"}
    </button>
    {isSidebarOpen && (
        <div>
            <ul>
                {["Dashboard", "Containers", "Images", "Volumes"].map((item) => (
                    <li
                        key={item}
                        className={`p-2 hover:bg-blue-50 dark:hover:bg-[#A2ACCD] text-black dark:text-gray-200 rounded cursor-pointer ${selectedTab === item ? "bg-blue-100 dark:bg-[#7988B7]" : ""}`}
                        onClick={() => {
                            setSelectedTab(item);
                            setSelectedContainerId(null); 
                        }}
                    >
                        <span className="flex items-center">
                            {tabIcons[item]} {item}
                        </span>
                    </li>
                ))}
                <hr className="border-t my-2 border-gray-300 dark:border-gray-600" />
                {["Docker Compose","Networks", "Docker Hub"].map((item) => (
                    <li
                        key={item}
                        className={`p-2 hover:bg-blue-50 dark:hover:bg-[#A2ACCD] text-black dark:text-gray-200 rounded cursor-pointer ${selectedTab === item ? "bg-blue-100 dark:bg-[#7988B7]" : ""}`}
                        onClick={() => {
                            setSelectedTab(item);
                            setSelectedContainerId(null); 
                        }}
                    >
                        <span className="flex items-center">
                            {tabIcons[item]} {item}
                        </span>
                    </li>
                ))}
            </ul>
        </div>
    )}
</aside>


            <main className={`flex-1 p-6 transition-all duration-300 ${isSidebarOpen ? 'ml-64' : 'ml-16'} h-[calc(100vh-3.5rem)] overflow-y-auto`}>
                <div className="bg-white dark:bg-[#091026] p-4 shadow rounded-lg min-h-full text-gray-900 dark:text-gray-100">
                    {/* Conditionally render content based on selectedContainerId */}
                    {selectedContainerId ? (
                        <ContainerDetails containerId={selectedContainerId} key={selectedContainerId} />
                    ) : (
                        <div>{content[selectedTab]}</div> 
                    )}
                </div>
            </main>
        </div>
    );
};

export default Dashboard;
