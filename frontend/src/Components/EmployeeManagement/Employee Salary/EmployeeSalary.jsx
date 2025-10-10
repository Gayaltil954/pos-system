import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { io } from "socket.io-client";

const EmployeeSalary = () => {
  const [salaries, setSalaries] = useState([]);
  const [form, setForm] = useState({
    employeeId: "",
    basicSalary: "",
    allowance: "",
    deductions: "",
    month: ""
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [work, setWork] = useState({}); // code -> minutes today
  const socket = useMemo(() => io("http://localhost:5000", { transports: ["websocket"] }), []);

  const HOURLY = {
    "Café Manager": 200,
    "Shift Supervisor": 210,
    "Inventory Manager": 220,
    "HR Coordinator": 260,
    "Barista": 205,
    "Cashier": 100,
    "Waiter/Waitress": 150,
    "Host/Hostess": 120,
    "Chef/Cook": 230,
    "Kitchen Assistant": 120,
    "Dishwasher/Cleaner": 180
  };

  useEffect(() => {
    fetchSalaries();
    socket.on("attendance:checkout", (evt) => {
      // Could trigger refresh of summaries if needed
    });
    return () => socket.disconnect();
  }, [socket]);

  const fetchSalaries = async () => {
    try {
      const res = await axios.get("http://localhost:5000/salary");
      setSalaries(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.error("Error fetching salaries:", err);
    } finally {
      setLoading(false);
    }
  };

  // Validate MongoDB ObjectId
  const isValidObjectId = (id) => /^[0-9a-fA-F]{24}$/.test(id);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!isValidObjectId(form.employeeId)) {
      setError("Employee ID must be a valid 24-character ObjectId");
      return;
    }

    const payload = {
      employeeId: form.employeeId,
      basicSalary: Number(form.basicSalary),
      allowance: Number(form.allowance || 0),
      deductions: Number(form.deductions || 0),
      month: form.month
    };

    try {
      await axios.post("http://localhost:5000/salary", payload);
      setForm({ employeeId: "", basicSalary: "", allowance: "", deductions: "", month: "" });
      fetchSalaries();
    } catch (err) {
      console.error(err.response?.data || err.message);
      setError(err.response?.data?.error || "Something went wrong");
    }
  };

  if (loading) return <p>Loading...</p>;

  return (
    <div className="p-4">
      <h2>Employee Salary</h2>
      <p>Hourly rates are pre-configured based on position.</p>

      <form onSubmit={handleSubmit} style={{ display: "grid", gap: "10px", maxWidth: "400px" }}>
        <input
          placeholder="Enter Employee ID (ObjectId)"
          value={form.employeeId}
          onChange={e => setForm({ ...form, employeeId: e.target.value })}
          required
        />
        <input
          placeholder="Basic Salary"
          type="number"
          value={form.basicSalary}
          onChange={e => setForm({ ...form, basicSalary: e.target.value })}
          required
        />
        <input
          placeholder="Allowance"
          type="number"
          value={form.allowance}
          onChange={e => setForm({ ...form, allowance: e.target.value })}
        />
        <input
          placeholder="Deductions"
          type="number"
          value={form.deductions}
          onChange={e => setForm({ ...form, deductions: e.target.value })}
        />
        <input
          placeholder="Month (YYYY-MM)"
          value={form.month}
          onChange={e => setForm({ ...form, month: e.target.value })}
          required
        />
        <button type="submit">Add Salary</button>
      </form>

      {error && <p style={{ color: "red" }}>{error}</p>}

      <h3 className="mt-4">Salary Records</h3>
      <table border="1" cellPadding="5">
        <thead>
          <tr>
            <th>Employee Name</th>
            <th>Position</th>
            <th>Month</th>
            <th>Basic</th>
            <th>Allowance</th>
            <th>Deductions</th>
            <th>Net</th>
            <th>Hourly Rate</th>
          </tr>
        </thead>
        <tbody>
          {Array.isArray(salaries) && salaries.map(s => (
            <tr key={s._id}>
              <td>{s.employeeId?.firstName || "N/A"} {s.employeeId?.lastName || ""}</td>
              <td>{s.employeeId?.position || "-"}</td>
              <td>{s.month}</td>
              <td>{s.basicSalary}</td>
              <td>{s.allowance}</td>
              <td>{s.deductions}</td>
              <td>{s.netSalary}</td>
              <td>{HOURLY[s.employeeId?.position] ?? "-"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default EmployeeSalary;
