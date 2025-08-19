// import React, { useState } from 'react';

// const SnapshotModal = ({ isOpen, onClose, onSubmit }) => {
//   const [snapshotName, setSnapshotName] = useState('');

//   const handleSubmit = () => {
//     onSubmit(snapshotName);
//     setSnapshotName('');
//   };

//   if (!isOpen) return null;

//   return (
//     <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
//       <div className="bg-white dark:bg-gray-800 p-6 rounded shadow-lg w-96">
//         <h2 className="text-lg font-semibold mb-4 text-gray-900 dark:text-white">Create Snapshot</h2>
//         <input
//           type="text"
//           value={snapshotName}
//           onChange={(e) => setSnapshotName(e.target.value)}
//           placeholder="Enter snapshot name"
//           className="w-full px-3 py-2 border border-gray-300 rounded mb-4"
//         />
//         <div className="flex justify-end space-x-2">
//           <button
//             onClick={onClose}
//             className="px-4 py-2 bg-gray-300 text-gray-800 rounded hover:bg-gray-400"
//           >
//             Cancel
//           </button>
//           <button
//             onClick={handleSubmit}
//             className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
//           >
//             Create
//           </button>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default SnapshotModal;
