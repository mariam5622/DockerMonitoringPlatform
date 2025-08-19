import { useState } from 'react';
import axios from 'axios';

export default function YamlGenerator({ visible, onClose }) {
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);

  const token = localStorage.getItem('token'); // Get token

  const handleGenerate = async () => {
    if (!prompt.trim()) return;

    setLoading(true);
    try {
      const response = await axios.post(
        'http://localhost:8080/api/yaml/generate',
        { prompt },
        { 
          responseType: 'blob',
          headers: {
            Authorization: `Bearer ${token}`,  // Add Bearer token here
          }
        }
      );

      const blob = new Blob([response.data], { type: 'application/x-yaml' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'generated.yaml');
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);

      onClose(); 
    } catch (error) {
      console.error('Erreur lors de la génération:', error);
    } finally {
      setLoading(false);
    }
  };

  if (!visible) return null;

  return (
    <div className="fixed inset-0 bg-transparent bg-opacity-500 flex items-center justify-center z-50">
      <div className="bg-blue-50 border border-2 dark:bg-[#ffffff] dark:border-blue-500 border-[#7e90cc] p-6 rounded-xl w-11/12 max-w-lg shadow-lg">
        <h3 className="text-lg font-semibold dark:text-blue-900 mb-4">  🤖 Descibe YAML stucture for your file</h3>
        <textarea
          rows={6}
          className="w-full p-2 border dark:bg-[#f8f8f8]  dark:text-black bg-white border-gray-300 rounded text-base"
          placeholder="Ex: Un service nginx exposé sur le port 80..."
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
        />
        <div className="mt-4 flex justify-end space-x-2">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-gray-200 rounded hover:cursor-pointer dark:bg-blue-500 hover:bg-blue-700 hover:text-white transition"
          >
           Cancel
          </button>
          <button
            onClick={handleGenerate}
            disabled={loading}
            className="px-4 py-2 bg-blue-600 dark:bg-blue-500 text-white rounded hover:bg-blue-700 hover:cursor-pointer transition disabled:opacity-50"
          >
            {loading ? 'Generating...' : 'Confirm and download'}
          </button>
        </div>
      </div>
    </div>
  );
}
