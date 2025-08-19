import React, { useState } from 'react';
import './App.css';

// Importing components
import NavBarUnLoggedIn from './Components/NavBarUnLoggedIn.jsx';
import WelcomePage from './Components/WelcomePage.jsx';
import { UserContextProvider } from './UserContext.jsx';
import { Routes, Route } from 'react-router-dom';
import Register from "./Components/Register.jsx";
import LoginPage from "./Components/LoginPage.jsx";
import HomePage from "./Components/HomePage.jsx";
import Dashboard from "./Components/Dashboard.jsx";
import ContainerDetails from "./Components/ContainerDetails.jsx";
import PhoneVerification from "./Components/PhoneVerification.jsx";
import StatisticsDash from "./Components/Statistics/StatisticsDash.jsx";
import { ThemeProvider } from './Components/ThemeContext.jsx';
import DockerLogViewer from './Components/DockerLogViewer.jsx';

import ComposeHandeling from './Components/ComposeHandeling.jsx';
import UserInformationForm from './Components/UserInformationForm.jsx';
import FeaturesPage from './Components/FeaturesPage.jsx';
import PhoneVerificationSecond from './Components/PhoneVerificationSecond.jsx';
import ForgotPassword from './Components/ForgotPassword.jsx';
import UserProfile from './Components/UserInformationForm.jsx';
import UserProfileDisplay from './Components/UserProfileDisplay.jsx';
import ConsoleComponent from './Components/ConsoleComponent.jsx';
import DockerHubSearch from './Components/DockerHubSearch.jsx';
function App() {
    // State hook example
    const [count, setCount] = useState(0);


    return (
        <>
            {/* UserContextProvider to provide user context to the entire app */}
            <UserContextProvider>
                {/* Routes for different pages */}
                <Routes>
                    {/* Route for NavBarUnLoggedIn */}
                    <Route path='/' element={<NavBarUnLoggedIn />}>
                        {/* Nested route for WelcomePage */}
                        <Route index element={<WelcomePage />} />
                        <Route path="/register" element={<Register/>}/>
                        <Route path="/login" element={<LoginPage/>}/>
                        <Route path="/home" element={<WelcomePage/>}/>
                        <Route path="/profile" element={<HomePage/>}/>
                        <Route path="/verify-phone" element={<PhoneVerification />} /> {/* Use relative path */}
                    <Route path="/forgot-password" element={<ForgotPassword />} />

                        <Route path="/verify-phone-second" element={<PhoneVerificationSecond />} /> {/* Use relative path */}
                        <Route path="/stat" element={<StatisticsDash />} /> {/* Use relative path */}
                        <Route path="/features" element={<FeaturesPage/>} /> {/* Use relative path */}

                    </Route>
                    {/* Private Routes - Requires Login */}
                    <Route path="/profile" element={<NavBarUnLoggedIn />}>
                    <Route path="/profile/userInfo" element={<UserInformationForm />} />
                    <Route path="/profile/userInfotwo" element={<UserProfileDisplay/>} />

                        <Route index element={<HomePage />} />
                        <Route path="containers" element={<HomePage />} /> {/* Use relative path */}
                        <Route path="containers/:containerId" element={<ContainerDetails />} /> 
                        {/* <Route path="containers/:containerId/logs" element={<ContainerLogs />} /> */}
                        <Route path="containers/:containerId/logs" element={<DockerLogViewer />} /> {/* Define the route for ContainerLogs */}
                   <Route path="dockerhub"  element= {<DockerHubSearch /> }></Route>

                        <Route path="dashboard" element={<Dashboard />} /> {/* Use relative path */}  
                                                {/* <Route path="dashboard/console" element={<ConsoleComponent/>} />   */}

                        
                               

                    </Route>
                </Routes>
            </UserContextProvider>
        </>
    );
}
 const AppWithProvider = () => (
   <ThemeProvider>
       <App />
   </ThemeProvider>
  );
  
   export default AppWithProvider;
// export default App;
