import { TopBar } from "./TopBar.jsx";
import {Grid} from "./Grid.jsx";



export default function StatisticsDash() {
    return (
        <div className="bg-white dark:bg-[#091026] rounded-lg pb-4 shadow h-[200vh]">
            <TopBar/>
            <Grid/>
        </div>
    )
}