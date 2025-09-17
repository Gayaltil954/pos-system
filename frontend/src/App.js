import './App.css';
import { Routes, Route } from "react-router-dom";

import Login from './Components/login/Login.jsx';   // ⬅️ New login page
import Home from './pages/Home.jsx';
import Payment from './Components/payment/payment.jsx';
import Orders from './Components/orders/Orders.jsx';
import Dashboard from './Components/Admin/Dashboard.jsx';


function App() {
  return (
    <div>
      <Routes>
        {/* Login will be the first page */}
        <Route path="/" element={<Login />} />

        {/* After login redirect to Home */}
        <Route path="/home" element={<Home />} />
        <Route path="/payment" element={<Payment />} />
        <Route path="/orders" element={<Orders />} />
        <Route path="/Dashboard" element={<Dashboard />} />

      </Routes>
    </div>
  );
}

export default App;