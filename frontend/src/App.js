// frontend/src/App.js
import './App.css';
import React from "react";
import { Routes, Route } from "react-router-dom";

// ✅ Employee Management Components
import AddEmployee from "./Components/EmployeeManagement/AddEmployee.jsx";
import ViewEmployee from "./Components/EmployeeManagement/ViewEmployee.jsx";
import UpdateEmployee from "./Components/EmployeeManagement/UpdateEmployee.jsx";
import DashbordHome from './Components/EmployeeManagement/Sidebar/DashbordHome.jsx';
import DashboardLayout from './Components/EmployeeManagement/Sidebar/DashboardLayout.jsx';
import EmployeeAttendance from './Components/EmployeeManagement/Attendance/EmployeeAttendance.jsx';
import EmployeeSalary from './Components/EmployeeManagement/Employee Salary/EmployeeSalary.jsx';
import Reports from './Components/EmployeeManagement/Reports/Reports.jsx';
import Account from './Components/EmployeeManagement/Account/Account.jsx';

// ✅ Other Pages / Components
import Login from './Components/login/Login.jsx';
import Home from './pages/Home.jsx';
import Payment from './Components/payment/payment.jsx';
import Orders from './Components/orders/Orders.jsx';
import Dashboard from './Components/Admin/Dashboard.jsx';

// ✅ Supplier & Navigation
import SupplierDashboard from './Components/Supplier/SupplierDashboard.jsx';
import Navigation from './Components/Navigation/Navigation.jsx';
import SupplierCreate from './Components/Supplier/SupplierCreate.jsx';
import SupplierRead from './Components/Supplier/SupplierRead.jsx';

// ✅ Customer Management
import CusPage from './Components/cusManagement/cusPage.jsx';
import CusPopUp from './Components/cusManagement/cusPopUp.jsx';
import CusNavi from './Components/Navigation/CusNavi.jsx';  
import CusPurchaseHistory from './Components/cusManagement/CusPurchaseHistory.jsx';
import CusPromotion from  './Components/cusManagement/CusPromotion.jsx';

// ✅ Inventory Management
import InventoryDashboard from './Components/inventory/InventoryDashboard.jsx';
import InventoryCRUD from './Components/inventory/inventory-crud.jsx';
import InventoryUpdate from './Components/inventory/inventory-update.jsx';
import DashboardHome from './Components/EmployeeManagement/Sidebar/DashbordHome.jsx';

function App() {
  return (
    <Routes>
      {/* 🔹 Authentication / Login */}
      <Route path="/" element={<Login />} />

      {/* 🔹 General pages */}
      <Route path="/home" element={<Home />} />
      <Route path="/payment" element={<Payment />} />
      <Route path="/orders" element={<Orders />} />
      <Route path="/dashboard" element={<Dashboard />} />
      <Route path="/navigation" element={<Navigation />} />

      {/* 🔹 Supplier Management */}
      <Route path="/supplier-dashboard" element={<SupplierDashboard />} />
      <Route path="/supplier-create" element={<SupplierCreate />} />
      <Route path="/supplier-read" element={<SupplierRead />} />

      {/* 🔹 Customer Management */}
      <Route path="/customers" element={<CusPage />} />
      <Route path="/customer-popup" element={<CusPopUp />} />
      <Route path="/customer-navigation" element={<CusNavi />} />
      <Route path="/CusPurchaseHistory" element={<CusPurchaseHistory />} />
      <Route path="/CusPurchaseHistory/:customerId" element={<CusPurchaseHistory />} />
      <Route path="/CusPromotion" element={<CusPromotion />} />

      {/* 🔹 Employee Management (nested under /employee) */}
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

      {/* 🔹 Inventory Management */}
      <Route path="/inventory" element={<InventoryDashboard />} />
      <Route path="/inventory/crud" element={<InventoryCRUD />} />
      <Route path="/inventory/update/:id" element={<InventoryUpdate />} />
    </Routes>
  );
}

export default App;
