import './App.css';
import React from 'react';
import { Routes, Route } from "react-router-dom";
import CusPage from './Components/cusManagement/cusPage.jsx';
import CusPopUp from './Components/cusManagement/cusPopUp.jsx';
import Home from './Components/Home/Home.jsx';

function App() {
  return (
    <div>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/customers" element={<CusPage />} />
        <Route path="/customer-popup" element={<CusPopUp />} />
      </Routes>
    </div>
  );
}
export default App;
