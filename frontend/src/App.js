// frontend/src/App.js
import './App.css';
import React from "react";
import { Routes, Route } from "react-router-dom";

// Employee Management Components
import AddEmployee from "./Components/EmployeeManagement/AddEmployee.jsx";
import ViewEmployee from "./Components/EmployeeManagement/ViewEmployee.jsx";
import UpdateEmployee from "./Components/EmployeeManagement/UpdateEmployee.jsx";
import DashbordHome from './Components/EmployeeManagement/Sidebar/DashbordHome.jsx';
import DashboardLayout from './Components/EmployeeManagement/Sidebar/DashboardLayout.jsx';
import EmployeeAttendance from './Components/EmployeeManagement/Attendance/EmployeeAttendance.jsx';
import EmployeeSalary from './Components/EmployeeManagement/Employee Salary/EmployeeSalary.jsx';
import Reports from './Components/EmployeeManagement/Reports/Reports.jsx';
import Account from './Components/EmployeeManagement/Account/Account.jsx';

// Other Pages / Components
import Login from './Components/login/Login.jsx';
import Home from './pages/Home.jsx';
import Payment from './Components/payment/payment.jsx';
import Orders from './Components/orders/Orders.jsx';
import Dashboard from './Components/Admin/Dashboard.jsx';

function App() {
  return (
    <Routes>
      {/* Login page */}
      <Route path="/" element={<Login />} />

      {/* After login pages */}
      <Route path="/home" element={<Home />} />
      <Route path="/payment" element={<Payment />} />
      <Route path="/orders" element={<Orders />} />
      <Route path="/dashboard" element={<Dashboard />} />

      {/* Employee Management routes using DashboardLayout */} 
       <Route path="/employee" element={<DashboardLayout />}>
         <Route index element={<DashbordHome />} /> 
         <Route path="add-employee" element={<AddEmployee />} />
        <Route path="viewemployee" element={<ViewEmployee />} />
        <Route path="update-employee/:id" element={<UpdateEmployee />} />
        <Route path="attendance-status" element={<EmployeeAttendance />} />
        <Route path="salary" element={<EmployeeSalary />} />
        <Route path="reports" element={<Reports />} />
        <Route path="account" element={<Account />} />
       </Route>
    </Routes>
  );
}

export default App;
