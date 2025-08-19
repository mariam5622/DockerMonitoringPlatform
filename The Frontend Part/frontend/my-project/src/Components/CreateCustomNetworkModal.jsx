


import React, { useState } from "react";
import axios from "axios";

const CreateCustomNetworkModal = ({ isOpen, onClose }) => {
  const [name, setName] = useState("");
  const [driver, setDriver] = useState("bridge");
  const [subnet, setSubnet] = useState("");
  const [gateway, setGateway] = useState("");
  const [parent, setParent] = useState(""); 
  const [result, setResult] = useState("");

  const getAuthHeaders = () => {
    const token = localStorage.getItem("token");
    return { Authorization: `Bearer ${token}` };
  };



 const handleCreate = async () => {
  try {
    const params = { name, driver };
    if (subnet) params.subnet = subnet;
    if (gateway) params.gateway = gateway;
    if (parent) params.parent = parent;

    const headers = getAuthHeaders(); // Get the Authorization header here

    const res = await axios.post(
      "http://localhost:8080/api/docker/network/create-custom",
      null,
      {
        params,
        headers,  // <-- Add headers here
      }
    );

    setResult(res.data);
  } catch (err) {
    setResult("Failed to create network.");
    console.error(err);
  }
};


  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-transparent bg-opacity-50 flex items-center justify-center z-[9999]">
      <div className="bg-blue-50 border border-2 dark:bg-[#ffffff] dark:border-blue-500 border-[#7e90cc] space-y-4 p-6 rounded-xl w-11/12 max-w-lg shadow-lg">
        <h3 className="text-lg dark:text-blue-900 text-blue-900 font-bold">Create a new network</h3>

        <input
          className="w-full border p-2 rounded dark:text-gray-900"
          placeholder="Network Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />

        <select
          className="w-full border p-2 rounded dark:text-gray-900"
          value={driver}
          onChange={(e) => setDriver(e.target.value)}
        >
          <option value="bridge">bridge</option>
          <option value="host">host</option>
          <option value="macvlan">macvlan</option>
          <option value="ipvlan">ipvlan</option>
          <option value="none">none</option>
          <option value="overlay">overlay</option>
        </select>

        <input
          className="w-full border p-2 rounded dark:text-gray-900"
          placeholder="Subnet (e.g. 192.168.1.0/24)"
          value={subnet}
          onChange={(e) => setSubnet(e.target.value)}
        />

        <input
          className="w-full border p-2 rounded dark:text-gray-900"
          placeholder="Gateway (e.g. 192.168.1.1)"
          value={gateway}
          onChange={(e) => setGateway(e.target.value)}
        />

        <input
          className="w-full border p-2 rounded dark:text-gray-900"
          placeholder="Parent (e.g. eth0 - for macvlan/ipvlan)"
          value={parent}
          onChange={(e) => setParent(e.target.value)}
        />

        <div className="flex justify-between mt-4">
          <button
            className="px-4 py-2 bg-gray-200 rounded hover:cursor-pointer dark:bg-blue-500 hover:bg-blue-700 hover:text-white transition"
            onClick={onClose}
          >
            Cancel
          </button>
          <button
            className="px-4 py-2 bg-blue-600 dark:bg-blue-500 text-white rounded hover:bg-blue-700 hover:cursor-pointer transition disabled:opacity-50"
            onClick={handleCreate}
          >
            Create
          </button>
        </div>

        {result && <p className="text-sm mt-2">{result}</p>}
      </div>
    </div>
  );
};

export default CreateCustomNetworkModal;
