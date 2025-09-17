import './App.css';
import { Routes, Route } from "react-router-dom"; // Add this import

import Home from './Components/Home/Home.jsx';
import SupplierDashboard from './Components/Supplier/SupplierDashboard.jsx';  // Import Orders component
import Dashboard from './Components/Admin/Dashboard.jsx';
import Navigation from './Components/Navigation/Navigation.jsx';
import SupplierCreate from './Components/Supplier/SupplierCreate.jsx';
import SupplierRead from './Components/Supplier/SupplierRead.jsx';


function App() {
  return (
    <div>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/supplierDashboard" element={<SupplierDashboard />} />
        <Route path="/Dashboard" element={<Dashboard />} />
        <Route path="/Navigation" element={<Navigation />} />
        <Route path="/SupplierCreate" element={<SupplierCreate />} />
        <Route path="/SupplierRead" element={<SupplierRead />} />

      </Routes>
    </div>
  );
}

export default App;