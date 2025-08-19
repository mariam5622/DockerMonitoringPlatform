import React, { useState } from 'react';
import axios from 'axios';
import YamlGenerator from './YamlGenerator';
import FileTranslator from './FileTranslator';
import { ArrowLeftRight } from 'lucide-react';

const ComposeHandeling = () => {
  const [file, setFile] = useState(null);
  const [filename, setFilename] = useState('');
  const [message, setMessage] = useState('');
  const [services, setServices] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [showTranslator, setShowTranslator] = useState(false);

  const token = localStorage.getItem('token'); // get token once

  const handleFileChange = (event) => {
    setFile(event.target.files[0]);
  };

  const handleFileUpload = async () => {
    if (!file) {
      setMessage("Please select a file first.");
      return;
    }
    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await axios.post('http://localhost:8080/api/docker-compose/upload', formData, {
        headers: { 
          'Content-Type': 'multipart/form-data',
          Authorization: `Bearer ${token}`, // Added token here
        },
      });
      setMessage(response.data.message || 'File uploaded successfully!');
    } catch (error) {
      setMessage('Upload failed: ' + (error.response?.data?.message || error.message));
    }
  };

  const handleStart = () => {
    // Pass token as query param in WebSocket URL since headers are not supported
    const wsUrl = `ws://localhost:8080/ws/compose/${filename}?token=${encodeURIComponent(token)}`;
    const socket = new WebSocket(wsUrl);

    socket.onopen = () => {
      socket.send(filename); // optional
      setMessage("Starting Docker Compose...\n");
    };

    socket.onmessage = (event) => {
      setMessage((prev) => prev + event.data + "\n");
    };

    socket.onerror = (e) => {
      console.error("WebSocket error:", e);
      setMessage("WebSocket error.");
    };

    socket.onclose = () => {
      console.log("WebSocket closed.");
    };
  };

  const handleStop = async () => {
    try {
      const response = await axios.post('http://localhost:8080/api/docker-compose/stop', null, {
        params: { filename },
        headers: {
          Authorization: `Bearer ${token}`, // Added token here
        },
      });
      setMessage(response.data.message);
    } catch (error) {
      setMessage('Stop failed: ' + (error.response?.data?.message || error.message));
    }
  };

  const handleListServices = async () => {
    try {
      const response = await axios.get('http://localhost:8080/api/docker-compose/services', {
        headers: {
          Authorization: `Bearer ${token}`, // Added token here
        },
      });
      setServices(response.data.services.split('\n'));
    } catch (error) {
      setMessage('Failed to list services: ' + (error.response?.data?.message || error.message));
    }
  };

  return (
    <div className='p-6'>
      <div className="mx-auto dark:bg-[#091026] bg-white space-y-8">
        <h1 className="text-3xl font-bold text-left dark:text-gray-100 text-blue-900">Docker Compose Manager</h1>

        <section className="space-y-4">
          <h2 className="text-2xl pb-4 font-semibold dark:text-gray-100 text-gray-700">Upload Docker Compose File</h2>
          <div className="flex items-center space-x-2">
            <input
              type="file"
              onChange={handleFileChange}
              className="block w-160 text-sm text-gray-500 dark:text-gray-100 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
            />

            <button
              onClick={handleFileUpload}
              className="px-6 py-2 bg-blue-500 hover:cursor-pointer text-white rounded hover:bg-blue-700 transition"
            >
              Upload
            </button>

            <button
              className="px-4 py-2 bg-gray-50 w-53 border hover:cursor-pointer text-blue-700 shadow rounded hover:bg-blue-700 hover:text-gray-50 transition"
              onClick={() => setShowModal(true)}
            >
              🤖 Generate with AI
            </button>

            <div>
              <button
                onClick={() => setShowTranslator(true)}
                className="bg-white flex px-4 py-2 w-53 rounded hover:cursor-pointer border hover:bg-blue-700 hover:text-gray-50 transition text-blue-700"
              >
                <ArrowLeftRight size={18} className='relative top-0.75' /> <span className='pl-1'>
                  Translate a file with AI
                </span>
              </button>

              {showTranslator && <FileTranslator onClose={() => setShowTranslator(false)} />}
            </div>
          </div>
          <YamlGenerator visible={showModal} onClose={() => setShowModal(false)} />
        </section>

        <section className="space-y-4">
          <h2 className="text-2xl font-semibold dark:text-gray-100 text-gray-700">Manage Docker Compose</h2>
          <div className="flex flex-col sm:flex-row items-center space-y-4 sm:space-y-0 sm:space-x-4">
            <input
              type="text"
              value={filename}
              onChange={(e) => setFilename(e.target.value)}
              placeholder="Enter filename (e.g., docker-compose.yml)"
              className="border border-gray-300 rounded px-4 py-2 w-full sm:w-2/3 focus:outline-none focus:ring-2 focus:ring-blue-400"
            />
            <button
              onClick={handleStart}
              className="px-6 py-2 bg-blue-500 text-white rounded hover:cursor-pointer hover:bg-blue-600 transition"
            >
              Start
            </button>
            <button
              onClick={handleStop}
              className="px-6 py-2 bg-blue-500 text-white rounded hover:cursor-pointer hover:bg-blue-600 transition"
            >
              Stop
            </button>
          </div>
        </section>

        <section className="space-y-4">
          <h2 className="text-2xl font-semibold dark:text-gray-100 text-gray-700">Running Docker Services</h2>
          <button
            onClick={handleListServices}
            className="px-6 py-2 bg-blue-500 text-white rounded hover:cursor-pointer hover:bg-blue-600 transition"
          >
            List Services
          </button>
          <ul className="list-disc dark:text-gray-200 list-inside text-gray-600 mt-4">
            {services.length > 0 && services[0] !== '' ? (
              services.map((service, index) => <li key={index}>{service}</li>)
            ) : (
              <li>No services running</li>
            )}
          </ul>
        </section>

        {message && (
          <div className="mt-6 p-4 bg-gray-100 rounded text-center text-gray-700 whitespace-pre-wrap max-h-96 overflow-y-auto">
            <strong>{message}</strong>
          </div>
        )}
      </div>
    </div>
  );
};

export default ComposeHandeling;
