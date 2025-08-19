import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {  Settings  } from "lucide-react";

function DockerModifier({ imageId }) {
  const [baseImage, setBaseImage] = useState('');
  const [newTag, setNewTag] = useState('');
  const [modificationScript, setModificationScript] = useState('');
  const [response, setResponse] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (imageId) {
      setBaseImage(imageId);
    }
  }, [imageId]);

 const handleModifyImage = async (e) => {
  e.preventDefault();
  setLoading(true);
  setResponse('');

  try {
    const token = localStorage.getItem('token');  // Get token from storage

    const res = await axios.post(
      'http://localhost:8080/api/docker/image/modify',
      {
        baseImage,
        newTag,
        modificationScript,
      },
      {
        headers: {
          Authorization: `Bearer ${token}`,  // Add bearer token here
        },
      }
    );

    setResponse(res.data);
  } catch (error) {
    setResponse(error.response?.data || '❌ An unexpected error occurred.');
  } finally {
    setLoading(false);
  }
};


  return (
    <div className="w-120 mx-auto p-4 border border-blue-700 bg-white rounded">
      <h2 className="text-xl font-bold mb-4 flex"> <Settings size={21} className='my-1 mr-1'/> Modify Docker Image</h2>
      <form onSubmit={handleModifyImage} className="space-y-4">
        <div>
          <label className="block font-medium">Base Image</label>
          <input
            type="text"
            value={baseImage}
            readOnly
            className="w-full border p-2 rounded bg-gray-100"
          />
        </div>

        <div>
          <label className="block font-medium">New Image Tag</label>
          <input
            type="text"
            value={newTag}
            onChange={(e) => setNewTag(e.target.value)}
            placeholder="e.g., ubuntu:custom"
            className="w-full border p-2 rounded"
            required
          />
        </div>

        <div>
          <label className="block font-medium">Modification Script</label>
          <textarea
            rows={5}
            value={modificationScript}
            onChange={(e) => setModificationScript(e.target.value)}
            placeholder="e.g., apt-get update && apt-get install -y curl"
            className="w-full border p-2 rounded"
            required
          ></textarea>
        </div>

   <div className='flex justify-center py-2'>  <button
          type="submit"
          disabled={loading}
          className="bg-blue-600  text-white px-4 py-2 rounded hover:cursor-pointer hover:bg-blue-700"
        >
          {loading ? 'Modifying...' : 'Modify Image'}
        </button></div>
      </form>
   
      {response && (
      <div className="mt-4 p-3 border bg-gray-100 rounded whitespace-pre-wrap overflow-auto max-w-full break-words">
  <strong>Response:</strong>
  <pre className="whitespace-pre-wrap break-words">{response}</pre>
</div>

      )}
    </div>
  );
}

export default DockerModifier;
