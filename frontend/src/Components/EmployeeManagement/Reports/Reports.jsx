// frontend/src/Components/EmployeeManagement/Reports/Reports.jsx
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './Reports.css';

const Reports = () => {
    const [reportData, setReportData] = useState([]);
    const [summary, setSummary] = useState({});
    const [month, setMonth] = useState(new Date().getMonth() + 1);
    const [year, setYear] = useState(new Date().getFullYear());
    const [loading, setLoading] = useState(false);

    const fetchMonthlyReport = async () => {
        setLoading(true);
        try {
            const response = await axios.get(
                `http://localhost:5000/employee/reports/monthly?month=${month}&year=${year}`
            );
            setReportData(response.data.report);
            setSummary(response.data.summary);
        } catch (error) {
            console.error('Error fetching report:', error);
            alert('Failed to fetch report data');
        }
        setLoading(false);
    };

    useEffect(() => {
        fetchMonthlyReport();
    }, []);

    const exportToCSV = () => {
        const headers = ['Employee', 'Position', 'Employee ID', 'Present Days', 'Total Overtime', 'Basic Salary', 'Overtime Pay', 'Total Salary'];
        const csvData = reportData.map(emp => [
            emp.employee,
            emp.position,
            emp.Employee_ID,
            emp.presentDays,
            emp.totalOvertime,
            emp.basicSalary,
            emp.overtimePay,
            emp.totalSalary
        ]);

        const csvContent = [
            headers.join(','),
            ...csvData.map(row => row.join(','))
        ].join('\n');

        const blob = new Blob([csvContent], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `salary-report-${month}-${year}.csv`;
        a.click();
        window.URL.revokeObjectURL(url);
    };

    const printReport = () => {
        window.print();
    };

    return (
        <div className="reports-container">
            <div className="reports-header">
                <h2>Monthly Salary Reports</h2>
                <div className="report-controls">
                    <select value={month} onChange={(e) => setMonth(e.target.value)}>
                        {Array.from({length: 12}, (_, i) => (
                            <option key={i+1} value={i+1}>
                                {new Date(2000, i).toLocaleString('default', { month: 'long' })}
                            </option>
                        ))}
                    </select>
                    <select value={year} onChange={(e) => setYear(e.target.value)}>
                        {Array.from({length: 5}, (_, i) => {
                            const year = new Date().getFullYear() - i;
                            return <option key={year} value={year}>{year}</option>;
                        })}
                    </select>
                    <button onClick={fetchMonthlyReport} disabled={loading}>
                        {loading ? 'Loading...' : 'Generate Report'}
                    </button>
                    <button onClick={exportToCSV} className="export-btn">
                        Export CSV
                    </button>
                    <button onClick={printReport} className="print-btn">
                        Print Report
                    </button>
                </div>
            </div>

            {summary && (
                <div className="summary-cards">
                    <div className="summary-card">
                        <h3>Total Employees</h3>
                        <p className="number">{summary.totalEmployees}</p>
                    </div>
                    <div className="summary-card">
                        <h3>Total Salary</h3>
                        <p className="number">LKR {summary.totalSalary?.toLocaleString()}</p>
                    </div>
                    <div className="summary-card">
                        <h3>Total Overtime</h3>
                        <p className="number">{summary.totalOvertime?.toFixed(2)} hours</p>
                    </div>
                    <div className="summary-card">
                        <h3>Period</h3>
                        <p className="number">{summary.period}</p>
                    </div>
                </div>
            )}

            <div className="report-table-container printable">
                <table className="report-table">
                    <thead>
                        <tr>
                            <th>Employee</th>
                            <th>Position</th>
                            <th>Employee ID</th>
                            <th>Present Days</th>
                            <th>Total Overtime</th>
                            <th>Basic Salary</th>
                            <th>Overtime Pay</th>
                            <th>Total Salary</th>
                        </tr>
                    </thead>
                    <tbody>
                        {reportData.map((emp, index) => (
                            <tr key={index}>
                                <td>{emp.employee}</td>
                                <td>{emp.position}</td>
                                <td>{emp.Employee_ID}</td>
                                <td>{emp.presentDays}</td>
                                <td>{emp.totalOvertime} hrs</td>
                                <td>LKR {emp.basicSalary.toLocaleString()}</td>
                                <td>LKR {emp.overtimePay.toLocaleString()}</td>
                                <td className="total-salary">LKR {emp.totalSalary.toLocaleString()}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {reportData.length === 0 && !loading && (
                <div className="no-data">
                    <p>No report data available for the selected period.</p>
                </div>
            )}
        </div>
    );
};

export default Reports;