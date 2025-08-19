import { useState, useRef, useEffect } from "react";

function ConsoleComponent({ onClose }) {
  const [input, setInput] = useState("");
  const [output, setOutput] = useState([]);
  const consoleEndRef = useRef(null);
  const socketRef = useRef(null);

  useEffect(() => {
    // Connect on mount
    socketRef.current = new WebSocket("ws://localhost:8080/ws/command");

    socketRef.current.onopen = () => {
      setOutput((prev) => [...prev, "Cnnected to command terminal"]);
    };

    socketRef.current.onmessage = (event) => {
      setOutput((prev) => [...prev, event.data]);
    };

    socketRef.current.onerror = (err) => {
      setOutput((prev) => [...prev, "WebSocket error: " + err.message]);
    };

    socketRef.current.onclose = () => {
      setOutput((prev) => [...prev, "Connection closed"]);
    };

    return () => {
      socketRef.current?.close();
    };
  }, []);

  const handleCommand = (e) => {
    e.preventDefault();
    if (!input.trim()) return;

    setOutput((prev) => [...prev, `> ${input}`]);
    socketRef.current.send(input);
    setInput("");
  };

  useEffect(() => {
    consoleEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [output]);

  return (
    <div className="bg-gray-900 w-240 text-white font-mono h-[30rem] rounded-lg flex flex-col relative">
      {onClose && (
        <button
          className="absolute top-2 right-8 text-white text-xl hover:cursor-pointer"
          onClick={onClose}
        >
          &times;
        </button>
      )}

      <div className="flex-1 overflow-y-auto p-4">
        {output.map((line, idx) => (
          <div key={idx}>{line}</div>
        ))}
        <div ref={consoleEndRef} />
      </div>

      <form onSubmit={handleCommand} className="p-2 border-t border-gray-800">
        <input
          type="text"
          className="bg-gray-900 text-white w-full p-2"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Enter shell command (e.g., docker ps)"
        />
      </form>
    </div>
  );
}

export default ConsoleComponent;
