import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { Play, Pause, Trash, FolderOpen, Eye } from "lucide-react";
import {
  Container, Boxes, Wrench, HardDrive, LayoutDashboard
} from "lucide-react";
import SingleContainerStatsGraph from "./Statistics/SingleContainerStatsGraph"
import DockerLogViewer from "./DockerLogViewer";
import { tr } from "framer-motion/client";
import Containers from "./Containers";
import DockerFileViewer from "./DockerFileViewer";
import InspectContainer from "./InspectContainer";




const ContainerDetails = ({ containerId }) => {
    const [container, setContainer] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [activeTab, setActiveTab] = useState("general");
    const [startButtonDisabled, setStartButtonDisabled] = useState(false);
    const [stopButtonDisabled, setStopButtonDisabled] = useState(true);
    const [backSelected , setBackSelected] = useState(null);
    const navigate = useNavigate();
const [showViewer, setShowViewer] = useState(false);



// const fetchContainerDetails = async (containerId) => {
//     setLoading(true);
//     setError(null);

//     try {
//         const token = localStorage.getItem('token');
//         const response = await axios.get(`http://localhost:8080/api/docker/details/${containerId}`);
//         setContainer(response.data);
//     } catch (err) {
//         setError("Failed to fetch container details.");
//     } finally {
//         setLoading(false);
//     }
// };

const fetchContainerDetails = async (containerId) => {
  setLoading(true);
  setError(null);

  try {
    const token = localStorage.getItem("token");
    const response = await axios.get(
      `http://localhost:8080/api/docker/details/${containerId}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );
    setContainer(response.data);
  } catch (err) {
    setError("Failed to fetch container details.");
  } finally {
    setLoading(false);
  }
};


    
    useEffect(() => {
  if (containerId) {
    fetchContainerDetails(containerId);
  }
}, [containerId]);


   useEffect(() => {
    if (!containerId) return;

    const token = localStorage.getItem("token");

    const interval = setInterval(async () => {
  try {
    const token = localStorage.getItem("token");
    const res = await fetch(`http://localhost:8080/api/docker/${containerId}/status`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    const data = await res.json();

    if (data.status === "running") {
      setStartButtonDisabled(true);
      setStopButtonDisabled(false);
    } else {
      setStartButtonDisabled(false);
      setStopButtonDisabled(true);
    }
  } catch (error) {
    console.error("Failed to fetch container status", error);
  }
}, 3000);


    return () => clearInterval(interval);
  }, [containerId]);

 const handleStartContainer = async () => {
  try {
    const token = localStorage.getItem("token");
    const response = await axios.post(
      "http://localhost:8080/api/docker/start",
      { containerId },
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );
    alert(response.data);
    fetchContainerDetails(containerId);
  } catch (error) {
    alert(`Error starting container: ${error.message}`);
  }
};



 const handleStopContainer = async () => {
  try {
    const token = localStorage.getItem("token");
    const response = await axios.post(
      "http://localhost:8080/api/docker/stop",
      { containerId },
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );
    alert(response.data);
    fetchContainerDetails(containerId);
  } catch (error) {
    alert(`Error stopping container: ${error.message}`);
  }
};


  const handleDeleteContainer = async () => {
  if (!window.confirm(`Are you sure you want to delete container ${containerId}?`)) return;

  try {
    const token = localStorage.getItem("token");
    const response = await axios.delete(
      `http://localhost:8080/api/docker/delete/${containerId}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );
    alert(response.data);
    fetchContainerDetails(containerId);
    navigate("/profile/containers");
  } catch (error) {
    alert("Error deleting container.");
  }
};



    const formatValue = (value) => {
        return value ? value : "N/A";
    };

    const truncateText = (text = "", length = 20) => {
        return text.length > length ? text.substring(0, length) + "..." : text;
    };

    const formatPorts = (ports) => {
        if (!ports || ports.length === 0) return "N/A";
        if (Array.isArray(ports)) {
            return ports.map(
                (port) => `${port.PrivatePort}${port.PublicPort ? ` → ${port.PublicPort}` : ""}/${port.Type}`
            ).join(", ");
        }
        return ports.toString();
    };
    const [loadingAction, setLoadingAction] = useState(null);

    const handleAction = async (action) => {
      setLoadingAction(action);
      try {
        if (action === "start") await handleStartContainer();
        if (action === "stop") await handleStopContainer();
        if (action === "delete") await handleDeleteContainer();
      } finally {
        setLoadingAction(null);
      }
    };
    const renderTabContent = () => {
        if (!container) return null;

        switch (activeTab) {
            case "general":
                return (
                    <div className="space-y-4 dark:text-white text-black">
                        <div><strong  className="text-blue-900 dark:text-blue-400">Name:</strong> {formatValue(container.Name)}</div>
                        <div><strong  className="text-blue-900 dark:text-blue-400">Status:</strong> {truncateText(container.Status)}</div>
                        <div><strong  className="text-blue-900 dark:text-blue-400">Image:</strong> {formatValue(container.Image)}</div>
                        <div><strong  className="text-blue-900 dark:text-blue-400">Ports:</strong> {formatPorts(container.Ports)}</div>
<div>
  <strong className="text-blue-900 dark:text-blue-400">Created At:</strong>{" "}
{container.CreatedAt 
  ? new Date(container.CreatedAt * 1000).toLocaleString() 
  : "N/A"}

</div>
                        <div><strong  className="text-blue-900 dark:text-blue-400">Memory Usage:</strong> {formatValue(container.Memory)}</div>
                        <div><strong  className="text-blue-900 dark:text-blue-400">CPU Usage:</strong> {formatValue(container.CPU)}</div>
                        <div><strong  className="text-blue-900 dark:text-blue-400">Mounts:</strong> {formatValue(container.Mounts)}</div>
                    </div>
                );
            case "metrics":
                return (
                  <SingleContainerStatsGraph containerId={containerId}/>

                );
            case "logs":
                return (
                    <div>
                        {/* <button className="text-blue-600" onClick={() => navigate(`/profile/containers/${containerId}/logs`)}>
                            View Full Logs
                        </button> */}
                        <DockerLogViewer containerId={containerId}/>
                    </div>
                );
            case "files":
                return (
                    <div>
      <span
        className="text-blue-700 dark:text-blue-500 hover:cursor-pointer underline"
        onClick={() => setShowViewer(!showViewer)}
      >
        View Container Files
      </span>

      {showViewer && (
        <div className="mt-4">
          <DockerFileViewer containerId={containerId} />
        </div>
      )}
    </div>
                );
                case "inspect":
                return (
                    <div>
                        {/* <button className="text-blue-600" onClick={() => navigate(`/profile/containers/${containerId}/logs`)}>
                            View Full Logs
                        </button> */}
                        <InspectContainer containerId={containerId}/>
                    </div>
                );
               
            default:
                return null;
        }
    };

    if (loading) {
        return (
            <div className="flex justify-center items-center min-h-screen bg-gray-100 text-gray-600">
                <div className="text-lg">Loading...</div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="text-red-600 text-center p-4 bg-red-100 border border-red-500 rounded">
                {error}
            </div>
        );
    }
 
    return (
      backSelected == null ? (
      <div className="min-h-screen dark:bg-[#091026] bg-white p-2 text-gray-800 font-sans">
        
      <div className="max-w-6xl mx-auto ">
        
        {/* Back link */}
        <div className="mb-8 flex ">
          <button onClick={() => setBackSelected(1)} className="text-blue-400 pr-8 dark:hover:text-blue-300 hover:text-blue-700 hover:cursor-pointer transition font-medium text-sm flex items-center gap-1">
            ← Back to Containers
          </button>
          
          <p className="dark:text-white text-blue-900">{container.Name}</p>
          <h2 className="text-3xl font-semibold flex items-center gap-2">
           
            <span className={`h-2 w-2 rounded-full my-2.25 mx-2 ${startButtonDisabled.valueOf(true) ? "bg-green-500" : "bg-red-500"}`}></span>
          </h2>

        </div>
      <div className="flex justify-between">
              <div className="flex gap-2">
                  
                  <div>
                    <Container size={30} className="mr-2 mt-3 text-blue-900 dark:text-gray-100" />
                  </div>

                  <div>
                      <h2 className="text-xl font-semibold dark:text-white text-blue-900 underline">{container.Name}</h2>
                      <p className="text-sm text-gray-600 dark:text-white mt-1 mb-6">View all details for container {container.Name}</p>
                    </div>
              </div>
            <div className="flex gap-2">
            <button
            onClick={() => handleAction("start")}
            disabled={startButtonDisabled.valueOf(true) || loadingAction}
            className={`flex items-center justify-between gap-1 hover:cursor-pointer py-2 px-5 my-4.5 rounded-md text-sm font-semibold transition-transform transform hover:scale-105 ${
              startButtonDisabled.valueOf(false) || loadingAction
                ? "bg-gray-200 text-gray-400 cursor-not-allowed"
                : "bg-blue-600 text-white hover:bg-blue-700"
            }`}
          >
            {loadingAction === "start" ? (
              <div className="loader" />
            ) : (
              <>
                <Play size={18} /> Start
              </>
            )}
          </button>
          
          <button
            onClick={() => handleAction("stop")}
            disabled={stopButtonDisabled.valueOf(true)
               || loadingAction}
            className={`flex items-center justify-between gap-1 hover:cursor-pointer py-2 px-5 my-4.5 rounded-md text-sm font-semibold transition-transform transform hover:scale-105 ${
              stopButtonDisabled.valueOf(false) || loadingAction
                ? "bg-gray-200 text-gray-400 cursor-not-allowed"
                : "bg-yellow-500 text-white hover:bg-yellow-600"
            }`}
          >
            {loadingAction === "stop" ? (
              <div className="loader" />
            ) : (
              <>
                <Pause size={18} /> Stop
              </>
            )}
          </button>
          <button
            onClick={() => handleAction("delete")}
            disabled={loadingAction}
            className="flex items-center justify-between gap-1 hover:cursor-pointer py-2 px-5 my-4.5  rounded-md text-sm font-semibold bg-red-500 text-white hover:bg-red-600 transition-transform transform hover:scale-105"
          >
            {loadingAction === "delete" ? (
              <div className="loader" />
            ) : (
              <>
                <Trash size={18} /> Delete
              </>
            )}
          </button>
            </div>
      </div>

        {/* Tabs */}
        <div className="border-b dark:bg-[#091026] dark:text-white text-gray-400 bg-white border-gray-300 flex space-x-10 text-sm font-medium mb-8">
          {["general", "metrics", "logs", "files","inspect"].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`pb-3 transition ${
                activeTab === tab
                  ? "border-b-2 border-blue-600 dark:text-blue-400 text-blue-600"
                  : "text-gray-500 dark:text-white dark:hover:text-blue-400 hover:text-gray-800 hover:cursor-pointer"
              }`}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <div className="bg-white dark:bg-[#091026]   border border-gray-200 rounded-lg p-8 shadow-sm transition-opacity duration-300 animate-fade-in">
          {renderTabContent()}
        </div>

      

       
      </div>
    </div>) : (
      <Containers/>
    )
      
    );
};

export default ContainerDetails;
