import React, { useEffect, useState } from 'react';
import axios from 'axios';

const InspectContainer = ({ containerId }) => {
  const [inspectionResult, setInspectionResult] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchInspection = async () => {
      if (!containerId) return;

      try {
        setError('');
        const token = localStorage.getItem('token');

        const response = await axios.get(`http://localhost:8080/api/docker/inspect/${containerId}`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        setInspectionResult(response.data);
      } catch (err) {
        setInspectionResult(null);
        setError("Erreur lors de l'inspection du conteneur. Vérifiez l'ID.");
      }
    };

    fetchInspection();
  }, [containerId]);

  return (
    <div className="w-full mx-auto bg-white shadow rounded-xl">
      <h1 className="text-blue-700 bg-white dark:bg-[#091026] dark:text-blue-400 text-left">
        Inspect Container
      </h1>

      {error && <p className="text-red-600">{error}</p>}

      {inspectionResult ? (
        <div className="mt-4 text-sm overflow-auto h-[500px] w-full bg-gray-50 p-4 rounded border">
          <pre className="whitespace-pre-wrap text-gray-800">
            {JSON.stringify(inspectionResult, null, 2)}
          </pre>
        </div>
      ) : !error && (
        <p className="text-gray-500 text-center">Aucun conteneur sélectionné.</p>
      )}
    </div>
  );
};

export default InspectContainer;
