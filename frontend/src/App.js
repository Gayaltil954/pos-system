// frontend/src/App.js
import './App.css';
import React from "react";
import { Route, Routes } from "react-router-dom";

import AddEmployee from "./Components/EmployeeManagement/AddEmployee.jsx";
import ViewEmployee from "./Components/EmployeeManagement/ViewEmployee.jsx";
import UpdateEmployee from "./Components/EmployeeManagement/UpdateEmployee.jsx";
import DashbordHome from './Components/EmployeeManagement/Sidebar/DashbordHome.jsx';
import DashboardLayout from './Components/EmployeeManagement/Sidebar/DashboardLayout.jsx';
import EmployeeAttendance from './Components/EmployeeManagement/Attendance/EmployeeAttendance.jsx';
import EmployeeSalary from './Components/EmployeeManagement/Employee Salary/EmployeeSalary.jsx';
import Reports from './Components/EmployeeManagement/Reports/Reports.jsx';
import Account from './Components/EmployeeManagement/Account/Account.jsx';


function App() {
  return (
    <Routes>
      {/* All routes use DashboardLayout */}
      <Route path="/" element={<DashboardLayout />}>
        <Route index element={<DashbordHome />} />
        <Route path="add-employee" element={<AddEmployee />} />
        <Route path="/viewemployee" element={<ViewEmployee />} />
        <Route path="update-employee/:id" element={<UpdateEmployee />} />
        <Route path="attendance-status" element={<EmployeeAttendance />} />
        <Route path="salary" element={<EmployeeSalary />} />
        <Route path="/reports" element={<Reports/>} />
        <Route path="/acc" element={<Account/>} />
      </Route>
    </Routes>
  );
}

export default App;
