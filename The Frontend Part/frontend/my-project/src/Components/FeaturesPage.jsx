import React from "react";
import { Boxes, HardDrive, Server, Terminal, FileText, Activity, Layers } from "lucide-react";
import Footer from "./Footer";

const features = [
  {
    icon: <Boxes className="w-10 h-10 text-blue-500" />,
    title: "Container Management",
    desc: "Start, stop, restart, inspect, and delete Docker containers effortlessly through a unified platform.",
  },
  {
    icon: <HardDrive className="w-10 h-10 text-green-500" />,
    title: "Image Handling",
    desc: "Seamlessly pull, tag, and manage Docker images from private and public repositories.",
  },
  {
    icon: <Layers className="w-10 h-10 text-yellow-500" />,
    title: "Volume & Network",
    desc: "Manage Docker volumes and networks for persistent storage and advanced configurations.",
  },
  {
    icon: <FileText className="w-10 h-10 text-purple-500" />,
    title: "Real-time Logs",
    desc: "Monitor and analyze real-time logs to keep track of container activities and debug efficiently.",
  },
  {
    icon: <Activity className="w-10 h-10 text-red-500" />,
    title: "Resource Monitoring",
    desc: "Track container CPU, memory, and network resource usage to optimize your deployments.",
  },
  {
    icon: <Terminal className="w-10 h-10 text-indigo-500" />,
    title: "Terminal Access",
    desc: "Execute shell commands directly within containers using an integrated web-based terminal.",
  },
  {
    icon: <Server className="w-10 h-10 text-teal-500" />,
    title: "Docker Compose",
    desc: "Simplify multi-container setups and orchestration with full Docker Compose support.",
  },
];

const DockerFeatures = () => {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50 dark:bg-[#0d1117] pt-20 px-6">
      <h1 className="text-4xl font-extrabold mb-12 text-gray-800 dark:text-white text-center">
        Platform Features
      </h1>

      <div className="flex flex-col space-y-8 w-full max-w-4xl">
        {features.map((feature, idx) => (
          <div
            key={idx}
            className="flex items-center p-6 rounded-2xl bg-white dark:bg-[#161b22] shadow-md hover:shadow-2xl hover:scale-[1.02] transition-all duration-300 space-x-6"
          >
            <div className="flex-shrink-0 p-4 bg-gray-100 dark:bg-gray-800 rounded-full">
              {feature.icon}
            </div>
            <div>
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">{feature.title}</h2>
              <p className="text-gray-600 dark:text-gray-400 leading-relaxed">{feature.desc}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-20 w-full">
        <Footer />
      </div>
    </div>
  );
};

export default DockerFeatures;
