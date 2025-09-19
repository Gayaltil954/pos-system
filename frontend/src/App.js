import './App.css';
import { Routes, Route } from "react-router-dom";

import Login from './Components/login/Login.jsx';   // ⬅️ New login page
import Home from './pages/Home.jsx';
import InventoryDashboard from './Components/inventory/inventory-Dashboard.jsx';  
import Payment from './Components/payment/payment.jsx';
import Orders from './Components/orders/Orders.jsx';

function App() {
  return (
    <div>
      <Routes>
        {/* Login will be the first page */}
        <Route path="/" element={<Login />} />

        {/* After login redirect to Home */}
        <Route path="/home" element={<Home />} />
        <Route path="/InventoryDashboard" element={<InventoryDashboard />} />
        <Route path="/payment" element={<Payment />} />
        <Route path="/orders" element={<Orders />} />
      </Routes>
    </div>
  );
}

export default App;