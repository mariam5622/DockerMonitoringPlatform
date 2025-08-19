import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { Play, Trash, HardDrive } from "lucide-react";
import Images from "./Images";
import DockerImageLayers from "./DockerImageLayers";
import DockerModifierModal from "./DockerModifierModal";

const ImageDetails = ({ imageId }) => {
  const [image, setImage] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeTab, setActiveTab] = useState("general");
  const [loadingAction, setLoadingAction] = useState(null);
  const navigate = useNavigate();
  const [backSelected, setBackSelected] = useState(null);

  // Helper to get auth headers
  const getAuthHeaders = () => ({
    Authorization: `Bearer ${localStorage.getItem("token")}`,
  });

  // Fetch image details with auth header
  const fetchImageDetails = () => {
    setLoading(true);
    axios
      .get(`http://localhost:8080/api/docker/images/details/${imageId}`, {
        headers: getAuthHeaders(),
      })
      .then((response) => {
        setImage(response.data);
        setLoading(false);
      })
      .catch(() => {
        setError("Failed to fetch image details.");
        setLoading(false);
      });
  };

  useEffect(() => {
    if (imageId) {
      fetchImageDetails();
    }
  }, [imageId]);

  const handleDeleteImage = async () => {
    if (!window.confirm(`Are you sure you want to delete image with id:  ${imageId}?`))
      return;

    setLoadingAction("delete");
    try {
      const response = await axios.delete(
        `http://localhost:8080/api/docker/image/delete/${imageId}`,
        { headers: getAuthHeaders() }
      );
      alert(response.data);
      setBackSelected(1); // Go back to images list
    } catch {
      alert("Error deleting image.");
    } finally {
      setLoadingAction(null);
    }
  };

  const handleStartImage = async (imageId) => {
    setLoadingAction("start");
    try {
      const response = await fetch(
        `http://localhost:8080/api/docker/start/id/${encodeURIComponent(imageId)}?exposedPort=&hostPort=`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            ...getAuthHeaders(),
          },
        }
      );
      const result = await response.text();
      alert(result);
    } catch (error) {
      console.error("Error starting container:", error);
      alert("Failed to start container.");
    } finally {
      setLoadingAction(null);
    }
  };

  const renderTabContent = () => {
    if (!image) return null;

    switch (activeTab) {
      case "general":
        return (
          <div className="space-y-4 dark:text-white text-black">
            <div>
              <strong className="text-blue-900 dark:text-blue-400">Name:</strong>{" "}
              {image.RepoTags?.[0]}
            </div>
            <div>
              <strong className="text-blue-900 dark:text-blue-400">Size:</strong> {image.Size}
            </div>
            <div>
              <strong className="text-blue-900 dark:text-blue-400">Created At:</strong>{" "}
              {new Date(image.Created).toLocaleString()}
            </div>
            <div>
              <strong className="text-blue-900 dark:text-blue-400">ID:</strong> {image.Id}
            </div>
          </div>
        );
      case "layers":
        return (
          <div>
            <DockerImageLayers imageId={image.Id} />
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

  return backSelected == null ? (
    <div className="min-h-screen dark:bg-[#091026] bg-white p-2 text-gray-800 font-sans">
      <div className="max-w-6xl mx-auto ">
        <div className="mb-8 flex ">
          <button
            onClick={() => setBackSelected(1)}
            className="text-blue-400 pr-8 dark:hover:text-blue-300 hover:text-blue-700 hover:cursor-pointer transition font-medium text-sm flex items-center gap-1"
          >
            ← Back to Images
          </button>
          <p className="dark:text-white text-blue-900">{image.RepoTags?.[0]}</p>
        </div>

        <div className="flex justify-between">
          <div className="flex gap-2">
            <HardDrive size={30} className="mr-2 mt-3 text-blue-900 dark:text-gray-100" />
            <div>
              <h2 className="text-xl font-semibold dark:text-white text-blue-900 underline">
                {image.RepoTags?.[0]}
              </h2>
              <p className="text-sm text-gray-600 dark:text-white mt-1 mb-6">
                View all details for image {image.RepoTags?.[0]}
              </p>
            </div>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => handleStartImage(image.Id)}
              disabled={loadingAction === "start"}
              className="flex items-center justify-between gap-1 hover:cursor-pointer py-2 px-5 my-4.5 rounded-md text-sm font-semibold bg-blue-500 text-white hover:bg-blue-700 transition-transform transform hover:scale-105 disabled:opacity-50"
            >
              {loadingAction === "start" ? <div className="loader" /> : <><Play size={18} /> Start</>}
            </button>
            <DockerModifierModal imageId={imageId} />
            <button
              onClick={handleDeleteImage}
              disabled={loadingAction === "delete"}
              className="flex items-center justify-between gap-1 hover:cursor-pointer py-2 px-5 my-4.5 rounded-md text-sm font-semibold bg-red-500 text-white hover:bg-red-600 transition-transform transform hover:scale-105 disabled:opacity-50"
            >
              {loadingAction === "delete" ? <div className="loader" /> : <><Trash size={18} /> Delete</>}
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="border-b dark:bg-[#091026] dark:text-white text-gray-400 bg-white border-gray-300 flex space-x-10 text-sm font-medium mb-8">
          {["general", "layers"].map((tab) => (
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
        <div className="bg-white dark:bg-[#091026] border border-gray-200 rounded-lg p-8 shadow-sm transition-opacity duration-300 animate-fade-in">
          {renderTabContent()}
        </div>
      </div>
    </div>
  ) : (
    <Images />
  );
};

export default ImageDetails;
