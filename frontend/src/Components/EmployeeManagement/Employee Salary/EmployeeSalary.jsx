// frontend/src/Components/EmployeeManagement/Employee Salary/EmployeeSalary.jsx
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './EmployeeSalary.css';

const EmployeeSalary = () => {
    const [employees, setEmployees] = useState([]);
    const [selectedEmployee, setSelectedEmployee] = useState('');
    const [month, setMonth] = useState(new Date().getMonth() + 1);
    const [year, setYear] = useState(new Date().getFullYear());
    const [salaryReport, setSalaryReport] = useState(null);
    const [loading, setLoading] = useState(false);
    const [attendanceSummary, setAttendanceSummary] = useState([]);

    useEffect(() => {
        fetchEmployees();
    }, []);

    const fetchEmployees = async () => {
        try {
            const response = await axios.get('http://localhost:5000/employee');
            setEmployees(response.data.employees);
        } catch (error) {
            console.error('Error fetching employees:', error);
        }
    };

    // Calculate hourly rate from basic salary (assuming 8 hours per day, 22 days per month)
    const calculateHourlyRate = (basicSalary) => {
        const monthlyHours = 8 * 22; // 8 hours/day * 22 working days
        const hourlyRate = monthlyHours;
        return Math.round(hourlyRate * 100) / 100; // Round to 2 decimal places
    };

    const calculateSalary = async () => {
        if (!selectedEmployee) {
            alert('Please select an employee');
            return;
        }

        setLoading(true);
        try {
            const response = await axios.post('http://localhost:5000/employee/salary/calculate', {
                employeeId: selectedEmployee,
                month: parseInt(month),
                year: parseInt(year)
            });
            
            // Modify the salary report to use hourly rate calculations
            const originalReport = response.data.salaryReport;
            const hourlyRate = calculateHourlyRate(originalReport.basicSalary);
            
            const modifiedReport = {
                ...originalReport,
                hourlyRate: hourlyRate,
                regularPay: originalReport.regularHours * hourlyRate,
                // Keep overtime pay as it's already calculated with OT rate
                totalSalary: (originalReport.regularHours * hourlyRate) + originalReport.overtimePay
            };
            
            setSalaryReport(modifiedReport);
            
            // Fetch attendance details
            const attendanceResponse = await axios.get(
                `http://localhost:5000/employee/attendance/records?employeeId=${selectedEmployee}&month=${month}&year=${year}`
            );
            setAttendanceSummary(attendanceResponse.data.attendance);
        } catch (error) {
            console.error('Error calculating salary:', error);
            alert('Error calculating salary: ' + (error.response?.data?.message || error.message));
        }
        setLoading(false);
    };

    const printSalarySlip = () => {
        const printContent = document.getElementById('salary-slip').innerHTML;
        const originalContent = document.body.innerHTML;
        
        document.body.innerHTML = printContent;
        window.print();
        document.body.innerHTML = originalContent;
        window.location.reload();
    };

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            weekday: 'short',
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    };

    const formatTime = (dateString) => {
        if (!dateString) return 'N/A';
        return new Date(dateString).toLocaleTimeString('en-US', {
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const getSelectedEmployee = () => {
        return employees.find(emp => emp._id === selectedEmployee);
    };

    return (
        <div className="employee-salary-container">
            <h2>Employee Salary Calculation</h2>
            
            <div className="salary-controls">
                <div className="control-group">
                    <label>Select Employee</label>
                    <select 
                        value={selectedEmployee} 
                        onChange={(e) => setSelectedEmployee(e.target.value)}
                    >
                        <option value="">Select Employee</option>
                        {employees.map(emp => (
                            <option key={emp._id} value={emp._id}>
                                {emp.firstName} {emp.lastName} - {emp.position} ({emp.Employee_ID})
                            </option>
                        ))}
                    </select>
                </div>
                
                <div className="control-group">
                    <label>Month</label>
                    <select value={month} onChange={(e) => setMonth(e.target.value)}>
                        {Array.from({length: 12}, (_, i) => (
                            <option key={i+1} value={i+1}>
                                {new Date(2000, i).toLocaleString('default', { month: 'long' })}
                            </option>
                        ))}
                    </select>
                </div>
                
                <div className="control-group">
                    <label>Year</label>
                    <select value={year} onChange={(e) => setYear(e.target.value)}>
                        {Array.from({length: 5}, (_, i) => {
                            const year = new Date().getFullYear() - i;
                            return <option key={year} value={year}>{year}</option>;
                        })}
                    </select>
                </div>
                
                <button 
                    onClick={calculateSalary} 
                    disabled={loading || !selectedEmployee}
                    className="calculate-btn"
                >
                    {loading ? 'Calculating...' : 'Calculate Salary'}
                </button>
            </div>

            {salaryReport && (
                <div className="salary-results">
                    <div id="salary-slip" className="salary-slip printable">
                        <div className="slip-header">
                            <div className="company-info">
                                <h2>Cafe Management System</h2>
                                <p>Employee Salary Slip</p>
                            </div>
                            <div className="period-info">
                                <h3>Period: {salaryReport.period}</h3>
                                <button onClick={printSalarySlip} className="print-btn">
                                    Print Slip
                                </button>
                            </div>
                        </div>
                        
                        <div className="employee-info">
                            <h4>Employee Details</h4>
                            <div className="info-grid">
                                <div className="info-item">
                                    <label>Employee Name:</label>
                                    <span>{salaryReport.employee.name}</span>
                                </div>
                                <div className="info-item">
                                    <label>Employee ID:</label>
                                    <span>{salaryReport.employee.Employee_ID}</span>
                                </div>
                                <div className="info-item">
                                    <label>Position:</label>
                                    <span>{salaryReport.employee.position}</span>
                                </div>
                                <div className="info-item">
                                    <label>Present Days:</label>
                                    <span>{salaryReport.presentDays}</span>
                                </div>
                            </div>
                        </div>
                        
                        <div className="salary-details">
                            <h4>Salary Calculation (Hourly Basis)</h4>
                            <table className="salary-table">
                                <tbody>
                                    <tr>
                                        <td>Hourly Rate:</td>
                                        <td>LKR. {salaryReport.hourlyRate?.toLocaleString()}/hr</td>
                                    </tr>
                                    <tr>
                                        <td>Total Worked Hours:</td>
                                        <td>{salaryReport.totalWorkedHours} hours</td>
                                    </tr>
                                    <tr>
                                        <td>Regular Hours ({salaryReport.presentDays} days × 5hrs/day):</td>
                                        <td>{salaryReport.regularHours} hours</td>
                                    </tr>
                                    <tr>
                                        <td>Regular Pay:</td>
                                        <td>LKR. {salaryReport.regularPay?.toLocaleString()}</td>
                                    </tr>
                                    <tr>
                                        <td>Overtime Hours:</td>
                                        <td>{salaryReport.totalOvertimeHours} hours</td>
                                    </tr>
                                    <tr>
                                        <td>Overtime Rate:</td>
                                        <td>LKR. {salaryReport.otRate}/hour</td>
                                    </tr>
                                    <tr className="overtime-row">
                                        <td>Overtime Pay:</td>
                                        <td>LKR. {salaryReport.overtimePay.toLocaleString()}</td>
                                    </tr>
                                    <tr className="total-row">
                                        <td><strong>Total Salary:</strong></td>
                                        <td><strong>LKR. {salaryReport.totalSalary.toLocaleString()}</strong></td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>

                        <div className="attendance-summary">
                            <h4>Attendance Summary</h4>
                            <div className="attendance-table">
                                <table>
                                    <thead>
                                        <tr>
                                            <th>Date</th>
                                            <th>Check In</th>
                                            <th>Check Out</th>
                                            <th>Worked Hours</th>
                                            <th>Overtime</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {attendanceSummary.map((record, index) => (
                                            <tr key={index}>
                                                <td>{formatDate(record.date)}</td>
                                                <td>{formatTime(record.checkIn)}</td>
                                                <td>{formatTime(record.checkOut)}</td>
                                                <td>{record.workedHours || 'N/A'}</td>
                                                <td>{record.overtimeHours || '0'}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>

                        <div className="calculation-note">
                            <p><strong>Calculation Note:</strong> Regular hours are calculated at LKR. {salaryReport.hourlyRate}/hr, overtime hours at LKR. {salaryReport.otRate}/hr</p>
                        </div>

                        <div className="slip-footer">
                            <div className="signature">
                                <p>_________________________</p>
                                <p>Authorized Signature</p>
                            </div>
                            <div className="generated-date">
                                <p>Generated on: {new Date().toLocaleDateString()}</p>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default EmployeeSalary;