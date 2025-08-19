import React, { useState, useEffect } from "react";
import { Layers } from "lucide-react";

const DockerImageLayers = ({ imageId }) => {
  const [layers, setLayers] = useState([]);
  const [expanded, setExpanded] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
   const fetchImageLayers = async () => {
  try {
    setLoading(true);
    setError(null);

    const token = localStorage.getItem("token"); // get token from localStorage

    const response = await fetch(`http://localhost:8080/api/docker/image-layers/${imageId}`, {
      headers: {
        "Authorization": `Bearer ${token}`, // add Bearer token header
      },
    });

    if (!response.ok) {
      throw new Error("Failed to fetch image layers");
    }

    const data = await response.json();
    setLayers(data);
    setExpanded({});
  } catch (err) {
    setError(err.message);
  } finally {
    setLoading(false);
  }
};


    if (imageId) {
      fetchImageLayers();
    }
  }, [imageId]);

  const toggleExpand = (index) => {
    setExpanded((prev) => ({
      ...prev,
      [index]: !prev[index],
    }));
  };

  return (
    <div className="mx-auto dark:bg-[#091026] dark:text-gray-100 bg-white rounded-2xl p-6">
      <h1 className="text-3xl font-bold dark:text-gray-100 text-blue-900 text-left mb-6 flex items-center">
        <Layers size={28} className="mr-3 dark:text-blue-400 text-blue-900" aria-hidden="true" />
        <span className="sr-only">Docker Image Layers Icon</span> Docker Image Layers
      </h1>

      {loading && <p className="text-center text-blue-500 animate-pulse">🔄 Loading...</p>}
      {error && <p className="text-center text-red-500 font-medium">❌ {error}</p>}

      {!loading && !error && layers.length === 0 && (
        <p className="text-center text-gray-500 italic mt-4">No layers found for this image.</p>
      )}

      {layers.length > 0 && (
        <ul className="space-y-3 mt-4">
          {layers.map((layer, index) => {
            const isExpanded = expanded[index];
            const maxPreviewLength = 180;
            const text = layer || "[Empty Layer]";
            const showToggle = text.length > maxPreviewLength;
            const displayText = isExpanded ? text : text.slice(0, maxPreviewLength) + (showToggle ? "..." : "");

            return (
              <li
                key={index}
                className="bg-blue-50 hover:bg-blue-100 rounded-xl shadow-sm px-4 py-3 text-gray-800 font-mono relative group whitespace-pre-wrap break-words"
              >
                {displayText}
                {showToggle && (
                  <button
                    onClick={() => toggleExpand(index)}
                    className="text-sm text-blue-500 hover:underline mt-2 block"
                    aria-expanded={isExpanded}
                    aria-controls={`layer-content-${index}`}
                  >
                    {isExpanded ? "Show less ▲" : "Show more ▼"}
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
};

export default DockerImageLayers;
