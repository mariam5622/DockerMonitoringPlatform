import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useParams } from 'react-router-dom';

const DockerFileViewer = ({ containerId: propContainerId }) => {
  const { containerId: paramContainerId } = useParams();
  const containerId = propContainerId || paramContainerId;

  const [path, setPath] = useState('/');
  const [files, setFiles] = useState([]);
  const [error, setError] = useState('');

  const parseLsOutput = (text) => {
    return text
      .split('\n')
      .filter(line => line.trim() && !line.startsWith('total'))
      .map(line => {
        const parts = line.trim().split(/\s+/);
        return {
          permissions: parts[0],
          owner: parts[2],
          group: parts[3],
          size: parts[4],
          date: `${parts[5]} ${parts[6]} ${parts[7]}`,
          name: parts.slice(8).join(' ')
        };
      });
  };

  const fetchContainerFiles = async (targetPath = path) => {
    if (!containerId) return;

    setError('');
    setFiles([]);

    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`http://localhost:8080/api/docker/files/${containerId}`, {
        params: { path: targetPath },
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      setFiles(parseLsOutput(response.data));
    } catch (err) {
      setError(err.response?.data || 'Something went wrong.');
    }
  };

  const handleFileClick = (file) => {
    if (file.permissions.startsWith('d')) {
      const newPath = path === '/' ? `/${file.name}` : `${path}/${file.name}`;
      setPath(newPath);
    }
  };

  const handleBack = () => {
    if (path === '/') return;
    const newPath = path.split('/').slice(0, -1).join('/') || '/';
    setPath(newPath);
  };

  useEffect(() => {
    fetchContainerFiles(path);
  }, [path]);

  return (
    <div className="p-4 max-w-full mx-auto">
      {error ? (
        <p className="text-red-600 mb-4">{error}</p>
      ) : (
        <div>
          {/* Back button and path display */}
          <div className="mb-4">
            <div className="flex items-center space-x-2 text-sm text-gray-600 dark:text-gray-300">
              <button
                onClick={handleBack}
                disabled={path === '/'}
                className="px-2 py-1 hover:cursor-pointer dark:hover:bg-blue-700 hover:bg-blue-500 hover:text-white bg-gray-200 dark:bg-blue-500 rounded"
              >
                ← Back
              </button>
              <span className="truncate">
                Current Path: <code className="font-mono">{path}</code>
              </span>
            </div>
          </div>

          {/* File list table */}
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm border border-gray-300">
              <thead className="bg-white text-gray-900 dark:bg-[#7e8fc1] dark:text-white">
                <tr>
                  <th className="border px-2 py-1 text-left">Permissions</th>
                  <th className="border px-2 py-1 text-left">Owner</th>
                  <th className="border px-2 py-1 text-left">Group</th>
                  <th className="border px-2 py-1 text-left">Size</th>
                  <th className="border px-2 py-1 text-left">Date</th>
                  <th className="border px-2 py-1 text-left">Name</th>
                </tr>
              </thead>
              <tbody>
                {files.map((file, idx) => (
                  <tr
                    key={idx}
                    onClick={() => handleFileClick(file)}
                    className={`${
                      file.permissions.startsWith('d') ? 'cursor-pointer' : ''
                    } dark:hover:bg-[#A2ACCD] hover:bg-blue-200 dark:bg-[#7988B7] bg-white text-black dark:text-white`}
                  >
                    <td className="border px-2 py-1">{file.permissions}</td>
                    <td className="border px-2 py-1">{file.owner}</td>
                    <td className="border px-2 py-1">{file.group}</td>
                    <td className="border px-2 py-1">{file.size}</td>
                    <td className="border px-2 py-1">{file.date}</td>
                    <td className="border px-2 py-1">
                      {file.permissions.startsWith('d') ? (
                        <span className="text-blue-900 dark:text-blue-300 underline">
                          {file.name}
                        </span>
                      ) : (
                        file.name
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default DockerFileViewer;
