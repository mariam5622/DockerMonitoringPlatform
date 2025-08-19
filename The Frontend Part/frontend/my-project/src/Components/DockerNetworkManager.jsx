import React, { useEffect, useState } from "react";
import axios from "axios";
import CustomContainerSelect from "./CustomContainerSelect";
import { Trash, ListCollapse } from "lucide-react";
import CreateNetworkModal from "./CreateNetworkModal";
import CreateCustomNetworkModal from "./CreateCustomNetworkModal";

const DockerNetworkManager = () => {
  const [containers, setContainers] = useState([]);
  const [networks, setNetworks] = useState([]);
  const [selectedContainer, setSelectedContainer] = useState("");
  const [selectedNetwork, setSelectedNetwork] = useState("");
  const [status, setStatus] = useState("");
  const [isConnected, setIsConnected] = useState(null);
  const [networkDetails, setNetworkDetails] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isCModalOpen, setIsCModalOpen] = useState(false);

  // Helper to get token and create headers
  const getAuthHeaders = () => {
    const token = localStorage.getItem("token");
    return { Authorization: `Bearer ${token}` };
  };

  // Fetch Docker containers
  const fetchContainers = () => {
    fetch("http://localhost:8080/api/docker/details", {
      headers: {
        ...getAuthHeaders(),
        "Content-Type": "application/json",
      },
    })
      .then((response) => {
        if (!response.ok) {
          throw new Error("Failed to fetch container data");
        }
        return response.json();
      })
      .then((data) => {
        setContainers(data);
      })
      .catch((err) => {
        setStatus(err.message);
      });
  };

  const fetchNetworkDetails = async (networkId) => {
    try {
      const response = await axios.get(
        `http://localhost:8080/api/docker/networks/${networkId}`,
        { headers: getAuthHeaders() }
      );
      setNetworkDetails(response.data);
      setStatus(`Loaded details for network: ${networkId}`);
    } catch (error) {
      setNetworkDetails(null);
      setStatus("Failed to load network details.");
      console.error(error);
    }
  };

  // Fetch Docker networks
  const fetchNetworks = () => {
    fetch("http://localhost:8080/api/docker/networks", {
      headers: {
        ...getAuthHeaders(),
        "Content-Type": "application/json",
      },
    })
      .then((response) => {
        if (!response.ok) {
          throw new Error("Failed to fetch network data");
        }
        return response.json();
      })
      .then((data) => {
        setNetworks(Array.isArray(data) ? data : []);
      })
      .catch((err) => {
        console.error("Error fetching networks:", err);
        setNetworks([]);
      });
  };

  useEffect(() => {
    fetchContainers();
    fetchNetworks();
  }, []);

  const handleNetworkSelect = (networkId) => {
    setSelectedNetwork(networkId);
    setNetworkDetails(null);
    fetchNetworkDetails(networkId);
    setStatus(`Selected network: ${networkId}`);
  };

  const handleNetworkSelectId = (networkId) => {
    setSelectedNetwork(networkId);
    setStatus(`Selected network: ${networkId}`);
  };

  // Connect container to selected network
  const handleConnect = async () => {
    try {
      await axios.post(
        "http://localhost:8080/api/docker/networks/connect",
        null,
        {
          params: {
            containerId: selectedContainer,
            networkId: selectedNetwork,
          },
          headers: getAuthHeaders(),
        }
      );
      setStatus("Connected successfully.");
    } catch (error) {
      setStatus("Connection failed.");
    }
  };

  // Check connection status between container and network
  const handleCheckConnection = async () => {
    try {
      const res = await axios.get(
        `http://localhost:8080/api/docker/networks/${selectedNetwork}/containers/${selectedContainer}/connected`,
        {
          headers: getAuthHeaders(),
        }
      );
      setIsConnected(res.data);
    } catch (error) {
      setIsConnected(null);
      setStatus("Check failed.");
    }
  };

  // Delete network
  const handleDeleteNetwork = async (networkId) => {
    try {
      await axios.delete(`http://localhost:8080/api/docker/networks/${networkId}`, {
        headers: getAuthHeaders(),
      });
      setStatus("Network deleted successfully.");
      fetchNetworks(); // refresh the list after deletion
    } catch (error) {
      setStatus("Failed to delete network.");
      console.error("Delete error:", error);
    }
  };

  // Disconnect container from network
  const handleDisconnect = async () => {
    if (!selectedContainer || !selectedNetwork) {
      setStatus("Please select both a container and a network.");
      return;
    }

    try {
      await axios.post(
        "http://localhost:8080/api/docker/networks/disconnect",
        null,
        {
          params: {
            containerId: selectedContainer,
            networkId: selectedNetwork,
          },
          headers: getAuthHeaders(),
        }
      );
      setStatus("Disconnected successfully.");
      setIsConnected(false);
    } catch (error) {
      setStatus("Disconnection failed.");
      console.error("Disconnection error:", error);
    }
  };

  return (
    <div className="p-6">
      {networkDetails ? (
        <div>
          <button
            onClick={() => setNetworkDetails(null)}
            className="text-blue-400 pr-8 dark:hover:text-blue-300 hover:text-blue-700 hover:cursor-pointer transition font-medium text-sm flex items-center gap-1"
          >
            ← Back to Networks
          </button>
          <div className="flex gap-2 mt-4">
            <div>
              <ListCollapse size={30} className="mt-3 text-blue-900 dark:text-gray-100" />
            </div>
            <div>
              <h2 className="text-xl font-semibold mt-3.25 dark:text-white text-blue-900 ">
                Network Details
              </h2>
              <p className="text-sm text-gray-600 ml-4 dark:text-white mt-1 mb-6">
                View all details for network
              </p>
            </div>
          </div>
          <div className="p-4 border rounded bg-gray-50 dark:bg-[#7988B7] dark:text-white text-black">
            <pre className="whitespace-pre-wrap text-sm max-h-140 overflow-auto">
              {JSON.stringify(networkDetails, null, 2)}
            </pre>
          </div>
        </div>
      ) : (
        <div className="mx-auto dark:bg-[#091026] bg-white space-y-8">
          <div className="flex justify-between items-center">
            <h2 className="text-3xl font-bold dark:text-gray-100 text-blue-900">
              Docker Network Manager
            </h2>
            <div>
              <button
                className="border bg-blue-500 border-blue-500 hover:border-blue-400  text-white hover:cursor-pointer rounded-sm py-2 px-4 hover:bg-blue-400"
                onClick={() => setIsCModalOpen(true)}
              >
                Create
              </button>

              <CreateCustomNetworkModal
                isOpen={isCModalOpen}
                onClose={() => setIsCModalOpen(false)}
              />
              <CreateNetworkModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
            </div>
          </div>

          <div className="flex">
            <div className="w-full">
              <CustomContainerSelect
                containers={containers}
                selectedContainer={selectedContainer}
                setSelectedContainer={setSelectedContainer}
              />
            </div>
          </div>

          {/* Network Table */}
          <div>
            <label className="block font-medium mb-2">Available Networks:</label>
            <table className="w-full text-sm">
              <thead className="bg-white dark:bg-[#091026]">
                <tr>
                  <th className="px-3 py-2 text-left font-medium border-b">Name</th>
                  <th className="px-3 py-2 text-left font-medium border-b">ID</th>
                  <th className="px-7.5 py-2 text-left font-medium border-b">Action</th>
                </tr>
              </thead>
              <tbody>
                {networks.map((network) => (
                  <tr
                    key={network.Id}
                    className={selectedNetwork === network.Id ? "dark:bg-[#7988B7] bg-blue-100" : ""}
                  >
                    <td
                      onClick={() => handleNetworkSelect(network.Id)}
                      className="px-3 hover:underline hover:text-blue-600 hover:cursor-pointer py-2 border-b"
                    >
                      {network.Name}
                    </td>
                    <td className="px-3 py-2 border-b">{network.Id}</td>
                    <td className="px-2 py-2 border-b space-x-2">
                      <button
                        onClick={() => handleNetworkSelectId(network.Id)}
                        className="text-blue-600 hover:underline dark:text-blue-400 hover:cursor-pointer px-2 py-1"
                      >
                        Select
                      </button>
                      <button
                        onClick={() => handleDeleteNetwork(network.Id)}
                        className="bg-transparent hover:cursor-pointer dark:text-white text-black px-2 py-1 rounded"
                      >
                        <Trash size={16} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Actions */}
          <div className="flex gap-4 mt-4 relative justify-end">
            <button
              className="border border-blue-500 hover:border-blue-400  bg-blue-500 text-white hover:cursor-pointer rounded-sm py-2 px-4 hover:bg-blue-400"
              onClick={handleConnect}
              disabled={!selectedContainer || !selectedNetwork}
            >
              Connect to Network
            </button>

            <button
              className="border bg-blue-500 border-blue-500 hover:border-blue-400  text-white  hover:cursor-pointer rounded-sm py-2 px-4 hover:bg-blue-400"
              onClick={handleCheckConnection}
              disabled={!selectedContainer || !selectedNetwork}
            >
              Check Connection
            </button>

            <button
              className="border bg-blue-500 border-blue-500 hover:border-blue-400  text-white hover:cursor-pointer rounded-sm py-2 px-4 hover:bg-blue-400"
              onClick={handleDisconnect}
              disabled={!selectedContainer || !selectedNetwork}
            >
              Disconnect from Network
            </button>
          </div>

          {/* Status */}
          {status && <p className="text-gray-700 mt-2">{status}</p>}
          {isConnected !== null && (
            <p className={`font-semibold mt-1 ${isConnected ? "text-green-600" : "text-red-600"}`}>
              Connection status: {isConnected ? "Connected" : "Not Connected"}
            </p>
          )}
        </div>
      )}
    </div>
  );
};

export default DockerNetworkManager;
