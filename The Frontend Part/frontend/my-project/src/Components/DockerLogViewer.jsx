import React, { useState, useEffect, useRef } from 'react';
import { useParams } from 'react-router-dom';

const DockerLogViewer = ({ containerId: propContainerId }) => {
    const { containerId: paramContainerId } = useParams();
    const containerId = propContainerId || paramContainerId; 

    const [logs, setLogs] = useState('');
    const logsRef = useRef(null);

    useEffect(() => {
        if (!containerId) return;

        const socket = new WebSocket(`ws://localhost:8080/ws/logs/${containerId}`);

        socket.onmessage = function(event) {
            setLogs((prevLogs) => prevLogs + event.data);
        };

        socket.onerror = function(error) {
            console.error("WebSocket Error: ", error);
        };

        return () => {
            socket.close();
        };
    }, [containerId]);

    useEffect(() => {
        if (logsRef.current) {
            logsRef.current.scrollTop = logsRef.current.scrollHeight;
        }
    }, [logs]);

    if (!containerId) {
        return (
            <div className="text-red-500 p-5">
                No container ID provided.
            </div>
        );
    }
    
    return (
        <div className="">
            <h1 className="text-blue-700 bg-white dark:bg-[#091026] dark:text-blue-400 text-left">View Logs for your running Container</h1>
            <div
                ref={logsRef}
                className="bg-white dark:bg-[#7988B7] dark:text-white text-black font-mono max-h-[500px] overflow-y-auto p-5 rounded-lg shadow-md mt-5 whitespace-pre-wrap"
            >
                {logs}
            </div>
        </div>
    );
    
};

export default DockerLogViewer;
