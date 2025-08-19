import React, { useState } from "react";
import axios from "axios";

const CreateNetworkModal = ({ isOpen, onClose }) => {
  const [networkName, setNetworkName] = useState("");
  const [createdNetworkId, setCreatedNetworkId] = useState("");
  const [error, setError] = useState("");

  // Helper to get auth headers
  const getAuthHeaders = () => {
    const token = localStorage.getItem("token");
    return { Authorization: `Bearer ${token}` };
  };

  const createNetwork = async () => {
    try {
      const response = await axios.post(
        "http://localhost:8080/api/docker/networks",
        null,
        {
          params: { name: networkName },
          headers: getAuthHeaders(),
        }
      );
      setCreatedNetworkId(response.data);
      setError("");
      setNetworkName("");
    } catch (err) {
      setError("Failed to create network.");
      setCreatedNetworkId("");
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-transparent bg-opacity-40 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl border border-blue-900 shadow-lg p-6 w-full max-w-md relative">
        <button
          onClick={onClose}
          className="absolute top-2 right-2 text-gray-600 hover:text-black text-xl"
        >
          ×
        </button>

        <h2 className="text-xl text-blue-900 font-bold mb-4">Create Docker Network</h2>

        <input
          type="text"
          placeholder="Enter network name"
          className="w-full border px-3 py-2 mb-2 rounded"
          value={networkName}
          onChange={(e) => setNetworkName(e.target.value)}
        />
        <div className="flex justify-center">
          <button
            onClick={onClose}
            className="px-4 py-2 mx-2 bg-gray-300 text-gray-800 rounded hover:bg-gray-400 hover:cursor-pointer"
          >
            Cancel
          </button>
          <button
            onClick={createNetwork}
            className="bg-blue-600 mx-2 px-4 py-2 text-white rounded hover:bg-blue-700 w-full hover:cursor-pointer"
          >
            Create Network
          </button>
        </div>

        {createdNetworkId && (
          <p className="text-green-600 mt-2">Network created with ID: {createdNetworkId}</p>
        )}
        {error && <p className="text-red-600 mt-2">{error}</p>}
      </div>
    </div>
  );
};

export default CreateNetworkModal;
