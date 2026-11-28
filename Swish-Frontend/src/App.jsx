import { BrowserRouter, Routes, Route } from "react-router-dom";
import ProfileSettingsDashboard from "./ProfileDashboard";
import HomePage from "./HomePage";

function App() {
	return (
		<BrowserRouter>
		<Routes>
			<Route path="/" element={<HomePage/>}/>
			<Route path="/profile" element={<ProfileSettingsDashboard/>}/>
		</Routes>
		</BrowserRouter>
	);
}

export default App;
