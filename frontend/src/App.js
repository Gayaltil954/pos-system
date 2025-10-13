// frontend/src/App.js
import './App.css';
import { Routes, Route } from "react-router-dom";
import React, { useState } from "react";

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
import HoldOrders from "./Components/orders/holdOrders.jsx";
import Setting from './Components/Settings/setting.jsx';



// ✅ Supplier & Navigation
import SupplierDashboard from './Components/Supplier/SupplierDashboard.jsx';
import Navigation from './Components/Navigation/Navigation.jsx';
import SupplierCreate from './Components/Supplier/SupplierCreate.jsx';
import SupplierRead from './Components/Supplier/SupplierRead.jsx';
import SupplierProfiles from './Components/Supplier/SupplierProfiles.jsx';
import SupplierProfileDetails from './Components/Supplier/SupplierProfileDetails.jsx';
import TopSuppliers from "./Components/Supplier/TopSuppliers";

// ✅ Customer Management
import CusPage from './Components/cusManagement/cusPage.jsx';
import CusPopUp from './Components/cusManagement/cusPopUp.jsx';
import CusNavi from './Components/Navigation/CusNavi.jsx';  
import CusPurchaseHistory from './Components/cusManagement/CusPurchaseHistory.jsx';
import CusPromotion from  './Components/cusManagement/CusPromotion.jsx';
import CusPromoUp from './Components/cusManagement/CusPromoUp.jsx';
import CusFullReport from "./Components/cusManagement/CusFullReport";

// ✅ Inventory Management
import InventoryDashboard from './Components/inventory/InventoryDashboard.jsx';
import InventoryCRUD from './Components/inventory/inventory-crud.jsx';
import InventoryUpdate from './Components/inventory/inventory-update.jsx';
import DashboardHome from './Components/EmployeeManagement/Sidebar/DashbordHome.jsx';

// ✅ Table Management
import TableManagement from './Components/Table/table.jsx';

function App() {

  const [cartItems, setCartItems] = useState([]);
  const [discount, setDiscount] = useState(0);
  const [coupon, setCoupon] = useState(null);
  const [orderType, setOrderType] = useState("Takeaway");
  const [tableNumber, setTableNumber] = useState("");
  const [holdId, setHoldId] = useState(null); // New state for hold order ID  


  return (
    <Routes>
      {/* 🔹 Authentication / Login */}
      <Route path="/" element={<Login />} />

      {/* 🔹 General pages */}
            <Route
        path="/home"
        element={
          <Home
            cartItems={cartItems}
            setCartItems={setCartItems}
            discount={discount}
            setDiscount={setDiscount}
            coupon={coupon}
            setCoupon={setCoupon}
            setOrderType={setOrderType}
            orderType={orderType}
            setTableNumber={setTableNumber}
            tableNumber={tableNumber}
          />
        }
      />
      <Route path="/payment" element={<Payment             holdId={holdId}
            setHoldId={setHoldId} 
            setCartItems={setCartItems}
            setDiscount={setDiscount}
            setCoupon={setCoupon}
            setOrderType={setOrderType}
            setTableNumber={setTableNumber}/>} />
      <Route path="/orders" element={<Orders />} />
      <Route path="/dashboard" element={<Dashboard />} />
      <Route path="/navigation" element={<Navigation />} />
      <Route path="/settings" element={<Setting />} />

      
      <Route
        path="/hold-orders"
        element={
          <HoldOrders
            onAddToCart={(item) => setCartItems(item)}
            setOrderType={(value) => setOrderType(value)}
            setTableNumber={(value) => setTableNumber(value)}
            setDiscount={(value) => setDiscount(value)}
            setCoupon={(value) => setCoupon(value)}
            setHoldId={(value) => setHoldId(value)}
          />
        }
      />



{/* 🔹 Supplier Management */}
      <Route path="/supplier-dashboard" element={<SupplierDashboard />} />
      <Route path="/supplier-create" element={<SupplierCreate />} />
      <Route path="/supplier-read" element={<SupplierRead />} />
      <Route path="/supplier-profiles" element={<SupplierProfiles />} />
      <Route path="/supplier-profiles/:id" element={<SupplierProfileDetails />} />
      <Route path="/top-suppliers" element={<TopSuppliers />} /> 

{/* 🔹 Customer Management */}
      <Route path="/customers" element={<CusPage />} />
      <Route path="/customer-popup" element={<CusPopUp />} />
      <Route path="/customer-navigation" element={<CusNavi />} />
      <Route path="/CusPurchaseHistory" element={<CusPurchaseHistory />} />
      <Route path="/CusPurchaseHistory/:customerId" element={<CusPurchaseHistory />} />
      <Route path="/CusPromotion" element={<CusPromotion />} />
      <Route path="/cusPromoUp" element={<CusPromoUp />} />
      <Route path="/CusFullReport" element={<CusFullReport />} />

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

      {/* 🔹 Table Management */}
      <Route path="/tables" element={<TableManagement />} />
    </Routes>
  );
}

export default App;
