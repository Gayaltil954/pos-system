// Reports.jsx with Kavi Class Names
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './Reports.css';

const Reports = () => {
    const [kaviReportData, setKaviReportData] = useState([]);
    const [kaviSummary, setKaviSummary] = useState({});
    const [kaviMonth, setKaviMonth] = useState(new Date().getMonth() + 1);
    const [kaviYear, setKaviYear] = useState(new Date().getFullYear());
    const [kaviLoading, setKaviLoading] = useState(false);

    // Calculate hourly rate from basic salary
    const kaviCalculateHourlyRate = (basicSalary) => {
        const kaviMonthlyHours = 8 * 22;
        const kaviHourlyRate = basicSalary / kaviMonthlyHours;
        return Math.round(kaviHourlyRate * 100) / 100;
    };

    // Calculate regular pay based on hourly rate
    const kaviCalculateRegularPay = (basicSalary, presentDays) => {
        const kaviHourlyRate = kaviCalculateHourlyRate(basicSalary);
        const kaviRegularHours = presentDays * 5;
        return Math.round(kaviRegularHours * kaviHourlyRate);
    };

    const kaviFetchMonthlyReport = async () => {
        setKaviLoading(true);
        try {
            const kaviResponse = await axios.get(
                `http://localhost:5000/employee/reports/monthly?month=${kaviMonth}&year=${kaviYear}`
            );
            
            // Modify the report data to use hourly rate calculations
            const kaviModifiedReport = kaviResponse.data.report.map(emp => {
                const kaviHourlyRate = kaviCalculateHourlyRate(emp.basicSalary);
                const kaviRegularPay = kaviCalculateRegularPay(emp.basicSalary, emp.presentDays);
                const kaviTotalSalary = kaviRegularPay + emp.overtimePay;
                
                return {
                    ...emp,
                    hourlyRate: kaviHourlyRate,
                    regularPay: kaviRegularPay,
                    totalSalary: kaviTotalSalary
                };
            });

            // Calculate new summary with hourly-based totals
            const kaviNewSummary = {
                ...kaviResponse.data.summary,
                totalSalary: kaviModifiedReport.reduce((sum, emp) => sum + emp.totalSalary, 0),
                totalRegularPay: kaviModifiedReport.reduce((sum, emp) => sum + emp.regularPay, 0),
                totalOvertimePay: kaviModifiedReport.reduce((sum, emp) => sum + emp.overtimePay, 0)
            };

            setKaviReportData(kaviModifiedReport);
            setKaviSummary(kaviNewSummary);
        } catch (error) {
            console.error('Error fetching report:', error);
            alert('Failed to fetch report data');
        }
        setKaviLoading(false);
    };

    useEffect(() => {
        kaviFetchMonthlyReport();
    }, []);

    const kaviExportToCSV = () => {
        const kaviHeaders = ['Employee', 'Position', 'Employee ID', 'Present Days', 'Total Overtime', 'Hourly Rate', 'Regular Pay', 'Overtime Pay', 'Total Salary'];
        const kaviCsvData = kaviReportData.map(emp => [
            emp.employee,
            emp.position,
            emp.Employee_ID,
            emp.presentDays,
            emp.totalOvertime,
            emp.hourlyRate,
            emp.regularPay,
            emp.overtimePay,
            emp.totalSalary
        ]);

        const kaviCsvContent = [
            kaviHeaders.join(','),
            ...kaviCsvData.map(row => row.join(','))
        ].join('\n');

        const kaviBlob = new Blob([kaviCsvContent], { type: 'text/csv' });
        const kaviUrl = window.URL.createObjectURL(kaviBlob);
        const kaviA = document.createElement('a');
        kaviA.href = kaviUrl;
        kaviA.download = `salary-report-${kaviMonth}-${kaviYear}.csv`;
        kaviA.click();
        window.URL.revokeObjectURL(kaviUrl);
    };

    const kaviPrintReport = () => {
        window.print();
    };

    return (
        <div className="kavi-reports-container">
            <div className="kavi-reports-header">
                <h2 className="kavi-first-letter">Monthly Salary Reports (Hourly Basis)</h2>
                <div className="kavi-report-controls">
                    <select value={kaviMonth} onChange={(e) => setKaviMonth(e.target.value)} className="kavi-month-select">
                        {Array.from({length: 12}, (_, i) => (
                            <option key={i+1} value={i+1}>
                                {new Date(2000, i).toLocaleString('default', { month: 'long' })}
                            </option>
                        ))}
                    </select>
                    <select value={kaviYear} onChange={(e) => setKaviYear(e.target.value)} className="kavi-year-select">
                        {Array.from({length: 5}, (_, i) => {
                            const kaviYear = new Date().getFullYear() - i;
                            return <option key={kaviYear} value={kaviYear}>{kaviYear}</option>;
                        })}
                    </select>
                    <button onClick={kaviFetchMonthlyReport} disabled={kaviLoading} className="kavi-generate-btn">
                        {kaviLoading ? 'Loading...' : 'Generate Report'}
                    </button>
                    <button onClick={kaviExportToCSV} className="kavi-export-btn">
                        Export CSV
                    </button>
                    <button onClick={kaviPrintReport} className="kavi-print-btn">
                        Print Report
                    </button>
                </div>
            </div>

            {kaviSummary && (
                <div className="kavi-summary-cards">
                    <div className="kavi-summary-card">
                        <h3>Total Employees</h3>
                        <p className="kavi-number">{kaviSummary.totalEmployees}</p>
                    </div>
                    <div className="kavi-summary-card">
                        <h3>Total Salary</h3>
                        <p className="kavi-number">LKR. {kaviSummary.totalSalary?.toLocaleString()}</p>
                    </div>
                    <div className="kavi-summary-card">
                        <h3>Total Overtime</h3>
                        <p className="kavi-number">{kaviSummary.totalOvertime?.toFixed(2)} hours</p>
                    </div>
                    <div className="kavi-summary-card">
                        <h3>Period</h3>
                        <p className="kavi-number">{kaviSummary.period}</p>
                    </div>
                </div>
            )}

            <div className="kavi-report-table-container kavi-printable">
                <table className="kavi-report-table">
                    <thead>
                        <tr>
                            <th className="kavi-first-letter">Employee</th>
                            <th className="kavi-first-letter">Position</th>
                            <th className="kavi-first-letter">Employee ID</th>
                            <th className="kavi-first-letter">Present Days</th>
                            <th className="kavi-first-letter">Total Overtime</th>
                            <th className="kavi-first-letter">Hourly Rate</th>
                            <th className="kavi-first-letter">Regular Pay</th>
                            <th className="kavi-first-letter">Overtime Pay</th>
                            <th className="kavi-first-letter">Total Salary</th>
                        </tr>
                    </thead>
                    <tbody>
                        {kaviReportData.map((emp, index) => (
                            <tr key={index} className="kavi-table-row">
                                <td className="kavi-employee-name kavi-first-letter">{emp.employee}</td>
                                <td className="kavi-position">{emp.position}</td>
                                <td className="kavi-employee-id">{emp.Employee_ID}</td>
                                <td className="kavi-present-days">{emp.presentDays}</td>
                                <td className="kavi-overtime">{emp.totalOvertime} hrs</td>
                                <td className="kavi-hourly-rate">LKR. {emp.hourlyRate?.toLocaleString()}/hr</td>
                                <td className="kavi-regular-pay">LKR. {emp.regularPay?.toLocaleString()}</td>
                                <td className="kavi-overtime-pay">LKR. {emp.overtimePay.toLocaleString()}</td>
                                <td className="kavi-total-salary kavi-first-letter">LKR. {emp.totalSalary.toLocaleString()}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {kaviReportData.length === 0 && !kaviLoading && (
                <div className="kavi-no-data">
                    <p className="kavi-first-letter">No report data available for the selected period.</p>
                </div>
            )}

            <div className="kavi-calculation-note">
                <p><strong className="kavi-first-letter">Calculation Method:</strong> Regular Pay = Present Days × 5 hours × Hourly Rate | Overtime Pay = Overtime Hours × OT Rate</p>
                <p><strong className="kavi-first-letter">Note:</strong> Hourly Rate is calculated from basic monthly salary (Basic Salary ÷ 176 hours per month)</p>
            </div>
        </div>
    );
};

export default Reports;