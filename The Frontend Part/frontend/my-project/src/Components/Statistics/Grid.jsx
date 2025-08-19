import React from "react";
import StatCards from "./StatCards";
import ContainerStatsGraph from "./ContainerStatsGraph.jsx";
import Working from "./Working.jsx";
import DockerStat from "./DockerStat.jsx";
import WorkingTable from "./WorkingTable.jsx";  // Correct import path
// import { ActivityGraph } from "./ActivityGraph";
// import { UsageRadar } from "./UsageRadar";
// import { RecentTransactions } from "./RecentTransactions";

export const Grid = () => {
    return (

        <div className="bg-white dark:bg-[#091026]">
            <div className="px-4 grid gap-3 grid-cols-12">
                <StatCards/>
                {/*<ActivityGraph />*/}
                {/*<UsageRadar />*/}
                {/*<RecentTransactions />*/}
            </div>
            <h2 className="text-2xl font-bold mt-10 text-center text-[#142867] dark:text-gray-100">Docker Statistics</h2>


         <div className="flex bg-white p-2  dark:bg-[#091026]">
             <Working/>
             <DockerStat/>
         </div>
            <WorkingTable/>

        </div>

    );
};