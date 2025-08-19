import React, { useState } from "react";

const CustomContainerSelect = ({ containers, selectedContainer, setSelectedContainer }) => {
  const [isOpen, setIsOpen] = useState(false);

  const selected = containers.find(c => c.Id === selectedContainer);

  return (
    <div className="relative">
      <label className="block font-medium mb-2">Select Container:</label>
      <div
        onClick={() => setIsOpen(!isOpen)}
        className="max-w-full border rounded px-3 py-2 bg-white dark:bg-[#091026] cursor-pointer"
      >
        {selected ? selected.Name || selected.Id : "-- Choose a container --"}
      </div>

      {isOpen && (
        <div className="absolute z-10 w-full border rounded dark:bg-[#7988B7] text-black dark:hover:text-white hover:text-black dark:text-white bg-white shadow mt-1 max-h-60 overflow-y-auto">
          {containers.map((c) => (
            <div
              key={c.Id}
              onClick={() => {
                setSelectedContainer(c.Id);
                setIsOpen(false);
              }}
              className="px-3 py-2 hover:bg-blue-100 dark:hover:bg-[#A2ACCD] dark:hover:text-white hover:text-black cursor-pointer"
            >
              {c.Name || c.Id}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default CustomContainerSelect;
