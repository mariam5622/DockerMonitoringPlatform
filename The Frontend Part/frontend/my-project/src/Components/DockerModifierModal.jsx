import React, { useState } from 'react';
import DockerModifier from './DockerModifier'; 
import { Wrench } from "lucide-react";
function DockerModifierModal({ imageId }) {
  const [isModalOpen, setIsModalOpen] = useState(false);

  const toggleModal = () => {
    setIsModalOpen(!isModalOpen);
  };

  return (
    <div>
      <button
        onClick={toggleModal}
        className="flex items-center justify-between gap-1 hover:cursor-pointer py-2.5 px-5 my-4.5 rounded-md text-sm font-semibold bg-blue-500 text-white hover:bg-blue-700 transition-transform transform hover:scale-105"
      >
       <Wrench size={18}/> Modify Image
      </button>

      {isModalOpen && (
        <div
          className="fixed inset-0 bg-transparent bg-opacity-50 flex justify-center items-center z-50"
          onClick={toggleModal}
        >
          <div
            className="bg-red-500  rounded"
            onClick={(e) => e.stopPropagation()} 
          >
            <button
              onClick={toggleModal}
              className="absolute top-2 right-2 text-xl font-bold"
            >
              &times;
            </button>
            <DockerModifier imageId={imageId} />
          </div>
        </div>
      )}
    </div>
  );
}

export default DockerModifierModal;
