import React, { useContext } from "react";
import { FiCalendar } from "react-icons/fi";
import { UserContext } from "../../UserContext.jsx";
import { SquareUser } from 'lucide-react';

import  {Link} from "react-router-dom";

const getCurrentDate = () => {
    const options = { weekday: "long", month: "short", day: "numeric", year: "numeric" };
    return new Date().toLocaleDateString(undefined, options);
};

export const TopBar = () => {
    const { user, ready } = useContext(UserContext);

    // If user data is not ready, show a loading state
    // if (!ready) {
    //     return <div>Loading...</div>;
    // }

    const userName = user ? user.name : "Guest"; 

    return (
        <div className="border-b px-4 mb-4 mt-2 pb-4 border-stone-200 dark:border-[#4b5883]  dark:bg-[#091026] bg-white">
            <div className="flex items-center justify-between p-0.5">
                <div className="flex ">

                     <div className="text-2xl mr-2">
                        🍀 </div>
                   <div>
                     <span className="text-sm flex font-bold  text-gray-700 dark:text-white">
                        
                       Good morning, {userName}!</span>
                    <span className="text-xs block text-stone-500 dark:text-gray-200">
                        {getCurrentDate()}
                    </span>
                   </div>
                </div>

                <Link to={"/profile/userinfotwo"} className="flex text-sm items-center gap-1.5 bg-stone-100 transition-colors hover:bg-blue-50 hover:cursor-pointer hover:text-blue-700 px-3 py-1.5 rounded dark:bg-[#091026] "
                >
                    <SquareUser size={16} />
                    <span>Profile</span>
                </Link>
            </div>
        </div>
    );
};
