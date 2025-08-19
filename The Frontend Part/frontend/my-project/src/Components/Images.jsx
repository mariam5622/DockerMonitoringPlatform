import React, { useEffect, useState } from "react";
import axios from "axios";
import {
    Search,
    Play,
    Trash,
    MoreVertical,
    Eye,
    Hammer
} from "lucide-react";
import ImageDetails from "./ImageDetails.jsx";

export default function Images({ onPathSelect }) {
    const [images, setImages] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [dropdownOpen, setDropdownOpen] = useState(null);
    const [showModal, setShowModal] = useState(false);
    const [imageTag, setImageTag] = useState("");
    const [directoryPath, setDirectoryPath] = useState("");
    const [hasDockerfile, setHasDockerfile] = useState(false);
    const [responseMessage, setResponseMessage] = useState("");
    const [searchQuery, setSearchQuery] = useState("");
    const [selectedImageId, setSelectedImageId] = useState(null);

    // Helper to get auth headers for all requests
    const getAuthHeaders = () => ({
        "Content-Type": "application/json",
        Authorization: `Bearer ${localStorage.getItem("token")}`,
    });

    const fetchImages = () => {
        setLoading(true);
        fetch("http://localhost:8080/api/docker/images/details", {
            headers: getAuthHeaders(),
        })
            .then((response) => {
                if (!response.ok) {
                    throw new Error("Failed to fetch image data");
                }
                return response.json();
            })
            .then((data) => {
                setImages(data);
                setLoading(false);
            })
            .catch((err) => {
                setError(err.message);
                setLoading(false);
            });
    };

    useEffect(() => {
        fetchImages();
    }, []);

    const handleRowClick = (imageId) => {
        setSelectedImageId(imageId);
    };

    const handleDirectoryChange = (event) => {
        const selectedFiles = Array.from(event.target.files);

        if (selectedFiles.length > 0) {
            const firstFile = selectedFiles[0];
            let splitPath = firstFile.webkitRelativePath.split("/");

            if (splitPath.length > 1) {
                splitPath.pop();
            }

            const detectedDirectory = splitPath.join("/");

            const hasDockerfile = selectedFiles.some(
                (file) => file.name === "Dockerfile"
            );

            setDirectoryPath(detectedDirectory);
            setHasDockerfile(hasDockerfile);

            if (onPathSelect && typeof onPathSelect === "function") {
                onPathSelect(detectedDirectory);
            } else {
                console.warn("onPathSelect prop is not a function or is missing.");
            }
        }
    };

    const handleClick = (event) => {
        event.preventDefault();
        document.getElementById("directoryInput").click();
    };

    const handleDeleteImage = async (imageId) => {
        try {
            const response = await axios.delete(
                `http://localhost:8080/api/docker/image/delete/${imageId}`,
                {
                    headers: getAuthHeaders(),
                }
            );
            alert(response.data);
            fetchImages(); // refresh after deletion
        } catch (error) {
            const errorMessage =
                error.response?.data?.message || "Error deleting image.";
            alert(errorMessage);
        }
    };

    const handleStartImage = async (imageId) => {
        try {
            const response = await fetch(
                `http://localhost:8080/api/docker/start/id/${encodeURIComponent(
                    imageId
                )}?exposedPort=&hostPort=`, // you can add ports here if needed
                {
                    method: "POST",
                    headers: getAuthHeaders(),
                }
            );

            const result = await response.text();
            alert(result);
        } catch (error) {
            console.error("Error starting container:", error);
            alert("Failed to start container.");
        }
    };

    const buildImage = async () => {
        if (!hasDockerfile) {
            alert("No Dockerfile found! Cannot build image.");
            return;
        }

        try {
            const response = await fetch("http://localhost:8080/api/docker/build", {
                method: "POST",
                headers: getAuthHeaders(),
                body: JSON.stringify({ dockerfilePath: directoryPath, imageTag }),
            });

            const result = await response.text();

            if (!result.startsWith("Error")) {
                window.alert("Docker image built successfully!");
                fetchImages(); // refresh image list after build
            } else {
                setResponseMessage(result);
            }
        } catch (error) {
            console.error("Error building image:", error);
            setResponseMessage("Failed to communicate with the backend.");
        }
    };

    const truncateText = (text = "", length = 20) => {
        return text.length > length ? text.substring(0, length) + "..." : text;
    };

    const filteredImages = images.filter((image) =>
        image.Id.toLowerCase().includes(searchQuery.trim().toLowerCase())
    );

    return selectedImageId !== null ? (
        <ImageDetails imageId={selectedImageId} />
    ) : (
        <div className="p-6">
            <h2 className="text-xl font-semibold text-blue-900 dark:text-blue-400">
                Images
            </h2>
            <p className="text-sm text-gray-600 mt-1 dark:text-white">
                View all images and applications.
            </p>
            <div className="flex items-center gap-4 mt-4">
                <div className="relative flex-1 mx-20">
                    <Search
                        className="absolute -left-18 top-2 text-gray-400"
                        size={16}
                    />
                    <input
                        type="text"
                        placeholder="Search images by ID..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="pl-8 w-3/4 text-sm h-8 -left-20 relative border-gray-400 border rounded-md"
                    />

                    <div className="-top-4 left-210 relative  hover:cursor-pointer hover:text-blue-400 text-blue-500">
                        <a
                            href="#"
                            onClick={handleClick}
                            className="relative hover:cursor-pointer hover:text-blue-400 dark:text-blue-400 left-8 -top-3"
                        >
                            <Hammer
                                className="absolute right-51.5 top-1 dark:text-blue-400"
                                size={16}
                            />
                            Build a new Image from here
                        </a>

                        <input
                            type="file"
                            id="directoryInput"
                            webkitdirectory="true"
                            directory=""
                            multiple
                            onChange={handleDirectoryChange}
                            className="hidden"
                        />

                        {directoryPath && (
                            <div className="text-blue-400">
                                <p>
                                    <strong className="text-blue-400 font-medium">
                                        Selected Directory:
                                    </strong>{" "}
                                    {directoryPath}
                                </p>
                                <p>
                                    <strong className="text-blue-400 font-medium">
                                        Dockerfile Found:
                                    </strong>{" "}
                                    {hasDockerfile ? "Yes" : "No"}
                                </p>

                                {hasDockerfile && (
                                    <div className="mt-2">
                                        <button
                                            onClick={() => setShowModal(true)}
                                            className="bg-blue-500 hover:cursor-pointer hover:bg-blue-400 text-white px-4 py-2 rounded"
                                        >
                                            Build Docker Image
                                        </button>
                                    </div>
                                )}

                                {showModal && (
                                    <div className="fixed inset-0 flex items-center justify-center bg-transparent bg-opacity-50 z-50">
                                        <div className="bg-white p-6 rounded-lg border shadow-md w-96">
                                            <h2 className="text-lg font-semibold mb-4">
                                                Enter Image Tag
                                            </h2>
                                            <input
                                                type="text"
                                                value={imageTag}
                                                onChange={(e) =>
                                                    setImageTag(e.target.value)
                                                }
                                                className="border border-gray-300 rounded text-gray-800 px-3 py-2 w-full text-sm mb-4"
                                                placeholder="e.g., my-custom-image:latest"
                                            />
                                            <div className="flex justify-end gap-2">
                                                <button
                                                    onClick={() =>
                                                        setShowModal(false)
                                                    }
                                                    className="bg-gray-300 hover:cursor-pointer hover:bg-blue-400 hover:text-white text-gray-700 px-4 py-2 rounded"
                                                >
                                                    Cancel
                                                </button>
                                                <button
                                                    onClick={buildImage}
                                                    className="bg-blue-500 hover:cursor-pointer hover:bg-blue-400  text-white px-4 py-2 rounded"
                                                >
                                                    Build
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {responseMessage && (
                                    <p className="mt-4">{responseMessage}</p>
                                )}
                            </div>
                        )}
                    </div>
                </div>
            </div>

            <div className=" mt-8">
                <table className="w-full border-collapse table-fixed text-sm">
                    <thead>
                        <tr className="border-b">
                            <th className="py-0.5 px-1 w-1/6 font-semibold">Tag</th>
                            <th className="py-0.5 px-2 w-1/6 font-semibold">ID</th>
                            <th className="py-0.5 px-2 w-1/6 font-semibold">Size</th>
                            <th className="py-0.5 px-2 w-1/6 font-semibold">Created</th>
                            <th className="py-0.5 px-2 w-1/6 font-semibold">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {loading ? (
                            <tr>
                                <td colSpan="6" className="py-1 px-2 text-center">
                                    Loading...
                                </td>
                            </tr>
                        ) : error ? (
                            <tr>
                                <td
                                    colSpan="6"
                                    className="py-1 px-2 text-red-500 text-center"
                                >
                                    {error}
                                </td>
                            </tr>
                        ) : (
                            filteredImages.map((image) => (
                                <tr
                                    key={image.Id}
                                    className="border-b hover:bg-gray-100 dark:hover:bg-[#A2ACCD] hover:cursor-pointer"
                                >
                                    <td
                                        className="py-0.5 px-2 break-words w-1/6 overflow-hidden hover:cursor-pointer hover:text-blue-500"
                                        onClick={() => handleRowClick(image.Id)}
                                    >
                                        {truncateText(image.RepoTags)}
                                    </td>

                                    <td className="py-0.5 px-4 break-words w-1/6 overflow-hidden">
                                        {truncateText(image.Id)}
                                    </td>
                                    <td className="py-0.5 px-19.5 break-words w-1/6 overflow-hidden">
                                        {truncateText(image.Size)}
                                    </td>
                                    <td className="py-0.5 px-5 break-words w-1/6 overflow-hidden">
                                        {truncateText(image.Created)}
                                    </td>
                                    <td className="py-1 px-12 flex gap-2 w-1/6 relative">
                                        <button
                                            onClick={() => handleStartImage(image.Id)}
                                            className={`bg-transparent hover:cursor-pointer dark:text-white text-black px-2 py-1 rounded `}
                                        >
                                            <Play size={16} />
                                        </button>
                                        <button
                                            onClick={() =>
                                                setDropdownOpen(
                                                    dropdownOpen === image.Id
                                                        ? null
                                                        : image.Id
                                                )
                                            }
                                            className="bg-transparent text-black dark:text-white px-2 py-1 hover:cursor-pointer rounded"
                                        >
                                            <MoreVertical size={16} />
                                        </button>
                                        {dropdownOpen === image.Id && (
                                            <div className="absolute text-gray-900 dark:text-white dark:bg-[#7988B7] dark:border-[#7988B7] bottom-full right-0 mt-1 bg-white shadow-md rounded-md w-48 z-50 border border-gray-300">
                                                <button
                                                    className="flex items-center gap-2 px-4 text-gray-900 dark:hover:bg-[#A2ACCD] dark:text-white py-2 w-full hover:cursor-pointer hover:bg-gray-100"
                                                    onClick={() =>
                                                        handleRowClick(image.Id)
                                                    }
                                                >
                                                    <Eye size={16} /> Inspect
                                                </button>
                                            </div>
                                        )}
                                        <button
                                            className="bg-transparent dark:text-white hover:cursor-pointer text-black px-2 py-1 rounded"
                                            onClick={() => handleDeleteImage(image.Id)}
                                        >
                                            <Trash size={16} />
                                        </button>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
