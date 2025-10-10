import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { io } from "socket.io-client";

const EmployeeAttendance = () => {
  const [attendance, setAttendance] = useState([]);
  const [liveLogs, setLiveLogs] = useState([]); // realtime check-ins/outs
  const [form, setForm] = useState({
    employeeId: "",
    date: "",
    status: "Present"
  });
  const [error, setError] = useState("");
  const socket = useMemo(() => io("http://localhost:5000", { transports: ["websocket"] }), []);

  useEffect(() => {
    fetchAttendance();
    // subscribe real-time
    socket.on("attendance:checkin", (evt) => {
      setLiveLogs((prev) => [{ type: "checkin", ...evt }, ...prev.slice(0, 49)]);
    });
    socket.on("attendance:checkout", (evt) => {
      setLiveLogs((prev) => [{ type: "checkout", ...evt }, ...prev.slice(0, 49)]);
    });
    return () => {
      socket.disconnect();
    };
  }, [socket]);

  const fetchAttendance = async () => {
    try {
      const res = await axios.get("http://localhost:5000/attendance");
      setAttendance(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const payload = {
      employeeId: form.employeeId,
      date: new Date(form.date),
      status: form.status
    };

    try {
      await axios.post("http://localhost:5000/attendance", payload);
      setForm({ employeeId: "", date: "", status: "Present" });
      fetchAttendance();
    } catch (err) {
      console.error(err.response?.data || err.message);
      setError(err.response?.data?.error || "Something went wrong");
    }
  };

  return (
    <div className="p-4">
      <h2>Employee Attendance</h2>
      <form onSubmit={handleSubmit} style={{ display: "grid", gap: "10px", maxWidth: "400px" }}>
        <input
          placeholder="Employee ID (e.g., EM3180)"
          value={form.employeeId}
          onChange={e => setForm({ ...form, employeeId: e.target.value })}
          required
        />
        <input
          type="date"
          value={form.date}
          onChange={e => setForm({ ...form, date: e.target.value })}
          required
        />
        <select
          value={form.status}
          onChange={e => setForm({ ...form, status: e.target.value })}
        >
          <option value="Present">Present</option>
          <option value="Absent">Absent</option>
        </select>
        <button type="submit">Mark Attendance</button>
      </form>
      {error && <p style={{ color: "red" }}>{error}</p>}

      <h3 className="mt-4">Attendance Records</h3>
      <table border="1" cellPadding="5">
        <thead>
          <tr>
            <th>Employee</th>
            <th>Date</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {attendance.map(a => (
            <tr key={a._id}>
              <td>{a.employeeName}</td>
              <td>{new Date(a.date).toLocaleDateString()}</td>
              <td>{a.status}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <h3 className="mt-4">Live Scans</h3>
      <table border="1" cellPadding="5">
        <thead>
          <tr>
            <th>Type</th>
            <th>Employee ID</th>
            <th>Name</th>
            <th>Time</th>
            <th>Worked (min)</th>
          </tr>
        </thead>
        <tbody>
          {liveLogs.map((l, idx) => (
            <tr key={idx}>
              <td>{l.type}</td>
              <td>{l.employeeId}</td>
              <td>{l.name}</td>
              <td>{new Date(l.checkIn || l.checkOut).toLocaleTimeString()}</td>
              <td>{l.workMinutes ?? "-"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default EmployeeAttendance;
