import React, { useState } from 'react';
import Images from './Images'; 

function ParentComponent() {
    const [selectedPath, setSelectedPath] = useState("");

    const handlePathSelect = (path) => {
        setSelectedPath(path);
        console.log("Selected path in parent:", path);
    };

    return (
        <div>
            <Images onPathSelect={handlePathSelect} />
            {selectedPath && <p>Selected Path: {selectedPath}</p>}
        </div>
    );
}

export default ParentComponent;