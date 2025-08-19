import { useState } from "react";
import { ArrowLeftRight } from "lucide-react";

function FileTranslator({ onClose }) {
  const [file, setFile] = useState(null);
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);

  const getDirectionFromFile = (filename) => {
    const ext = filename.toLowerCase().split(".").pop();
    if (ext === "yaml" || ext === "yml") {
      return "yaml-to-docker";
    } else if (ext === "dockerfile" || filename.toLowerCase() === "dockerfile") {
      return "docker-to-yaml";
    }
    return "docker-to-yaml";
  };

  const handleFileUpload = async () => {
    if (!file) return;

    setLoading(true);
    setResult("");

    try {
      const token = localStorage.getItem("token"); // get token
      const direction = getDirectionFromFile(file.name);
      const formData = new FormData();
      formData.append("file", file);
      formData.append("direction", direction);

      const response = await fetch("http://localhost:8080/api/yaml/translate", {
        method: "POST",
        body: formData,
        headers: {
          Authorization: `Bearer ${token}`,  // <-- added bearer token here
        },
      });

      if (!response.ok) {
        throw new Error("Translation failed");
      }

      const textResult = await response.text();
      setResult(textResult);

      // download the translated file
      const downloadExt = direction === "docker-to-yaml" ? "yaml" : "dockerfile";
      const blob = new Blob([textResult], { type: "text/plain" });
      const link = document.createElement("a");
      link.href = URL.createObjectURL(blob);
      link.download = `translated.${downloadExt}`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (err) {
      setResult("Translation failed.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-transparent bg-opacity-500 z-50">
      <div className="bg-blue-50 border border-2 dark:bg-[#ffffff] dark:border-blue-500 border-[#7e90cc] p-6 rounded-xl w-11/12 max-w-lg shadow-lg relative">
        <button
          onClick={onClose}
          className="absolute top-3 right-3 text-gray-500 hover:text-gray-700 text-lg font-bold"
          aria-label="Close"
        >
          &times;
        </button>

        <h2 className="text-xl font-semibold mb-4 dark:text-blue-900 flex">
          <ArrowLeftRight size={20} className="my-1 mr-1.25" />
          Translate Dockerfile / YAML
        </h2>
        <input
          type="file"
          onChange={(e) => setFile(e.target.files[0])}
          accept=".yaml,.yml,.txt,.dockerfile"
          className="mb-4 w-full dark:text-blue-400"
        />
        <div className="flex gap-2">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-gray-200 rounded hover:cursor-pointer dark:bg-blue-500 hover:bg-blue-700 hover:text-white transition"
          >
            Cancel
          </button>
          <button
            onClick={handleFileUpload}
            disabled={loading || !file}
            className="bg-blue-600 hover:cursor-pointer hover:bg-blue-700 text-white px-4 py-2 rounded w-full"
          >
            {loading ? "Translating..." : "Translate"}
          </button>
        </div>

        {result && (
          <pre className="mt-6 p-4 bg-gray-100 border rounded overflow-auto text-sm whitespace-pre-wrap max-h-48">
            {result}
          </pre>
        )}
      </div>
    </div>
  );
}

export default FileTranslator;
