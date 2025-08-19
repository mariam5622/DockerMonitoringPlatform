import ConsoleComponent from "./ConsoleComponent";

function ConsoleModal({ visible, onClose }) {
  if (!visible) return null;

  return (
    <div className="fixed inset-0 bg-transparent bg-opacity-70 flex items-center justify-center z-50">
      <div className="bg-gray-900 rounded-lg w-3/4 max-w-3xl shadow-lg relative">
        <button
          className="absolute top-2 right-8  text-white text-xl hover:text-red-500"
          onClick={onClose}
        >
         &times;
        </button>
        <ConsoleComponent />
      </div>
    </div>
  );
}

export default ConsoleModal;
