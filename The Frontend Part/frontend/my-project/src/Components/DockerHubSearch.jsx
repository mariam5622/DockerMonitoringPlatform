import { useState } from "react";
import axios from "axios";

function DockerHubSearch() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [error, setError] = useState(null);

  // Pull state
  const [pullOutput, setPullOutput] = useState("");
  const [pullLoading, setPullLoading] = useState(false);
  const [pullError, setPullError] = useState(null);

  const getAuthHeaders = () => {
    const token = localStorage.getItem("token");
    return token ? { Authorization: `Bearer ${token}` } : {};
  };

  const handleSearch = async () => {
    try {
      // Note: GET with body is uncommon, so we use params here, headers as third arg
      const response = await axios.get(
        "http://localhost:8080/api/dockerhub/search",
        {
          params: { query },
          headers: getAuthHeaders(),
        }
      );
      setResults(response.data.results || []);
      setError(null);
    } catch (err) {
      setError("Failed to fetch results");
      setResults([]);
      console.error(err.response || err);
    }
  };

  const handlePull = async (imageName) => {
    setPullLoading(true);
    setPullError(null);
    setPullOutput("");
    try {
      const res = await axios.post(
        "http://localhost:8080/api/dockerhub/pull",
        null,
        {
          params: { imageName },
          // headers: getAuthHeaders(),
        }
      );
      setPullOutput(res.data);
    } catch (err) {
      setPullError("Failed to pull image");
      console.error(err.response || err);
    }
    setPullLoading(false);
  };

  return (
    <div className="p-6 mx-auto  dark:bg-[#091026] bg-white ">
      <h2 className="text-3xl font-bold dark:text-gray-100 text-blue-900">
        Docker Hub Repository
      </h2>
      <p className="text-sm text-gray-600 dark:text-white mt-2 mb-6">
        Search and pull images.
      </p>

      <div className="flex space-x-4 mb-6">
        <input
          type="text"
          placeholder="Search repositories..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="flex-grow p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <button
          onClick={handleSearch}
          className="px-4 py-2  bg-blue-500 border-blue-500 hover:border-blue-400  hover:cursor-pointer text-white rounded-md transition"
        >
          Search
        </button>
      </div>

      {error && <p className="text-red-600 mb-4">{error}</p>}

      {results.length > 0 ? (
        <ul className="space-y-4 mb-10">
          {results.map((repo) => (
            <li
              key={repo.repo_name}
              className="border border-gray-300 rounded-md p-4 hover:shadow-md transition flex justify-between items-center"
            >
              <div>
                <h3 className="text-lg font-bold text-blue-700">{repo.repo_name}</h3>
                <p className="text-gray-700 mb-2">
                  {repo.short_description || "No description"}
                </p>
                <div className="flex space-x-4 text-sm text-gray-600">
                  <span>⭐ Stars: {repo.star_count.toLocaleString()}</span>
                  <span>⬇️ Pulls: {repo.pull_count.toLocaleString()}</span>
                  {repo.is_official && (
                    <span className="text-green-600 font-semibold">Official</span>
                  )}
                  {repo.is_automated && (
                    <span className="text-yellow-600 font-semibold">Automated</span>
                  )}
                </div>
              </div>
              <button
                onClick={() => handlePull(repo.repo_name)}
                disabled={pullLoading}
                className={`ml-4 px-4 py-2 rounded text-white ${
                  pullLoading
                    ? "bg-green-400 cursor-not-allowed"
                    : "bg-green-600 hover:bg-green-700  hover:cursor-pointer"
                } transition`}
              >
                {pullLoading ? "Pulling..." : "Pull"}
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-gray-500 mb-10">No results to display</p>
      )}

      {pullError && <p className="text-red-600 mb-4">{pullError}</p>}

      {pullOutput && (
        <pre className="bg-gray-900 p-4 rounded max-h-64 overflow-auto whitespace-pre-wrap text-sm text-green-300">
          {pullOutput}
        </pre>
      )}
    </div>
  );
}

export default DockerHubSearch;
