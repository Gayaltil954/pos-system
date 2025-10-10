// frontend/src/Components/EmployeeManagement/Attendance/AttendanceRecords.jsx
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './AttendanceRecords.css';

const BASE = "http://localhost:5000";

const AttendanceRecords = () => {
    const [attendance, setAttendance] = useState([]);
    const [employees, setEmployees] = useState([]);
    const [filters, setFilters] = useState({
        employeeId: 'all',
        month: new Date().getMonth() + 1,
        year: new Date().getFullYear()
    });
    const [loading, setLoading] = useState(false);
    const [summary, setSummary] = useState({});

    useEffect(() => {
        fetchEmployees();
        fetchAttendance();
    }, []);

    const fetchEmployees = async () => {
        try {
            const response = await axios.get(`${BASE}/employee`);
            setEmployees(response.data.employees);
        } catch (error) {
            console.error('Error fetching employees:', error);
        }
    };

    const fetchAttendance = async () => {
        setLoading(true);
        try {
            const params = new URLSearchParams();
            if (filters.employeeId !== 'all') params.append('employeeId', filters.employeeId);
            if (filters.month) params.append('month', filters.month);
            if (filters.year) params.append('year', filters.year);

            const response = await axios.get(`${BASE}/employee/attendance/records?${params}`);
            const attendanceData = response.data.attendance || [];
            setAttendance(attendanceData);

            // Calculate summary
            const presentDays = attendanceData.filter(a => a.checkOut).length;
            const totalOvertime = attendanceData.reduce((sum, a) => sum + (a.overtimeHours || 0), 0);
            const totalWorkedHours = attendanceData.reduce((sum, a) => sum + (a.workedHours || 0), 0);

            setSummary({
                presentDays,
                totalOvertime: parseFloat(totalOvertime.toFixed(2)),
                totalWorkedHours: parseFloat(totalWorkedHours.toFixed(2)),
                totalRecords: attendanceData.length
            });

        } catch (error) {
            console.error('Error fetching attendance:', error);
        }
        setLoading(false);
    };

    const handleFilterChange = (e) => {
        setFilters({
            ...filters,
            [e.target.name]: e.target.value
        });
    };

    const applyFilters = () => {
        fetchAttendance();
    };

    const exportToCSV = () => {
        const headers = ['Date', 'Employee', 'Employee ID', 'Position', 'Check In', 'Check Out', 'Worked Hours', 'Overtime Hours', 'Status'];
        const csvData = attendance.map(record => [
            new Date(record.date).toLocaleDateString(),
            `${record.employeeId?.firstName} ${record.employeeId?.lastName}`,
            record.Employee_ID,
            record.employeeId?.position,
            record.checkIn ? new Date(record.checkIn).toLocaleTimeString() : 'N/A',
            record.checkOut ? new Date(record.checkOut).toLocaleTimeString() : 'N/A',
            record.workedHours || '0',
            record.overtimeHours || '0',
            record.status
        ]);

        const csvContent = [
            headers.join(','),
            ...csvData.map(row => row.join(','))
        ].join('\n');

        const blob = new Blob([csvContent], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `attendance-${filters.month}-${filters.year}.csv`;
        a.click();
        window.URL.revokeObjectURL(url);
    };

    const formatTime = (dateString) => {
        if (!dateString) return 'N/A';
        return new Date(dateString).toLocaleTimeString('en-US', {
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            weekday: 'short'
        });
    };

    const getStatusBadge = (record) => {
        if (!record.checkIn) return <span className="status absent">Absent</span>;
        if (!record.checkOut) return <span className="status present">Present</span>;
        return <span className="status completed">Completed</span>;
    };

    return (
        <div className="attendance-records-container">
            <div className="attendance-header">
                <h2>Attendance Records</h2>
                <div className="header-actions">
                    <button onClick={exportToCSV} className="export-btn">
                        Export CSV
                    </button>
                </div>
            </div>

            <div className="filters-section">
                <div className="filter-group">
                    <label>Employee</label>
                    <select name="employeeId" value={filters.employeeId} onChange={handleFilterChange}>
                        <option value="all">All Employees</option>
                        {employees.map(emp => (
                            <option key={emp._id} value={emp._id}>
                                {emp.firstName} {emp.lastName} ({emp.Employee_ID})
                            </option>
                        ))}
                    </select>
                </div>
                
                <div className="filter-group">
                    <label>Month</label>
                    <select name="month" value={filters.month} onChange={handleFilterChange}>
                        {Array.from({length: 12}, (_, i) => (
                            <option key={i+1} value={i+1}>
                                {new Date(2000, i).toLocaleString('default', { month: 'long' })}
                            </option>
                        ))}
                    </select>
                </div>
                
                <div className="filter-group">
                    <label>Year</label>
                    <select name="year" value={filters.year} onChange={handleFilterChange}>
                        {Array.from({length: 5}, (_, i) => {
                            const year = new Date().getFullYear() - i;
                            return <option key={year} value={year}>{year}</option>;
                        })}
                    </select>
                </div>
                
                <button onClick={applyFilters} disabled={loading} className="apply-btn">
                    {loading ? 'Loading...' : 'Apply Filters'}
                </button>
            </div>

            {Object.keys(summary).length > 0 && (
                <div className="summary-cards">
                    <div className="summary-card">
                        <h3>Total Records</h3>
                        <p className="number">{summary.totalRecords}</p>
                    </div>
                    <div className="summary-card">
                        <h3>Present Days</h3>
                        <p className="number">{summary.presentDays}</p>
                    </div>
                    <div className="summary-card">
                        <h3>Total Worked Hours</h3>
                        <p className="number">{summary.totalWorkedHours}</p>
                    </div>
                    <div className="summary-card">
                        <h3>Total Overtime</h3>
                        <p className="number">{summary.totalOvertime} hrs</p>
                    </div>
                </div>
            )}

            <div className="attendance-table-container">
                {loading ? (
                    <div className="loading">Loading attendance records...</div>
                ) : attendance.length === 0 ? (
                    <div className="no-data">
                        <p>No attendance records found for the selected period.</p>
                    </div>
                ) : (
                    <table className="attendance-table">
                        <thead>
                            <tr>
                                <th>Date</th>
                                <th>Employee</th>
                                <th>Employee ID</th>
                                <th>Position</th>
                                <th>Check In</th>
                                <th>Check Out</th>
                                <th>Worked Hours</th>
                                <th>Overtime</th>
                                <th>Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {attendance.map(record => (
                                <tr key={record._id}>
                                    <td className="date-cell">{formatDate(record.date)}</td>
                                    <td className="employee-cell">
                                        {record.employeeId?.firstName} {record.employeeId?.lastName}
                                    </td>
                                    <td className="id-cell">{record.Employee_ID}</td>
                                    <td className="position-cell">{record.employeeId?.position}</td>
                                    <td className="time-cell">{formatTime(record.checkIn)}</td>
                                    <td className="time-cell">{formatTime(record.checkOut)}</td>
                                    <td className="hours-cell">{record.workedHours || 'N/A'}</td>
                                    <td className="overtime-cell">{record.overtimeHours || '0'}</td>
                                    <td className="status-cell">
                                        {getStatusBadge(record)}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>
        </div>
    );
};

export default AttendanceRecords;