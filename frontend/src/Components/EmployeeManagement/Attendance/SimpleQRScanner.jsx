// frontend/src/Components/EmployeeManagement/Attendance/SimpleScanner.jsx
import React, { useState } from 'react';
import axios from 'axios';
import './QRScanner.css';

const SimpleScanner = () => {
    const [scanResult, setScanResult] = useState(null);
    const [loading, setLoading] = useState(false);
    const [employeeInfo, setEmployeeInfo] = useState(null);
    const [scanHistory, setScanHistory] = useState([]);
    const [employeeId, setEmployeeId] = useState('');

    const handleScan = async (e) => {
        e.preventDefault();
        if (loading || !employeeId.trim()) return;
        
        const qrData = employeeId.trim().startsWith('EMP:') ? employeeId.trim() : `EMP:${employeeId.trim()}`;
        
        setLoading(true);
        try {
            const response = await axios.post('http://localhost:5000/employee/attendance/scan', {
                qrData: qrData
            });
            
            setScanResult(response.data);
            
            const empResponse = await axios.get(`http://localhost:5000/employee/qr/${qrData}`);
            setEmployeeInfo(empResponse.data.employee);

            setScanHistory(prev => [{
                ...response.data,
                employee: empResponse.data.employee,
                timestamp: new Date()
            }, ...prev.slice(0, 4)]);

            setEmployeeId(''); // Clear input after successful scan

        } catch (error) {
            console.error('Scan error:', error);
            setScanResult({
                message: error.response?.data?.message || 'Scan failed',
                type: 'error'
            });
        }
        setLoading(false);
    };

    const getStatusColor = (type) => {
        switch (type) {
            case 'checkin': return '#28a745';
            case 'checkout': return '#007bff';
            case 'error': return '#dc3545';
            default: return '#6c757d';
        }
    };

    return (
        <div className="qr-scanner-container">
            <div className="qr-scanner-header">
                <h2>Employee Attendance Scanner</h2>
                <p>Enter Employee ID to mark attendance</p>
            </div>

            <div className="manual-scanner-section">
                <form onSubmit={handleScan} className="manual-scan-form">
                    <div className="input-group">
                        <label htmlFor="employeeId">Employee ID:</label>
                        <input
                            type="text"
                            id="employeeId"
                            value={employeeId}
                            onChange={(e) => setEmployeeId(e.target.value)}
                            placeholder="Enter Employee ID (e.g., EMP1234)"
                            disabled={loading}
                            autoFocus
                        />
                        <button type="submit" disabled={loading || !employeeId.trim()}>
                            {loading ? '⏳ Processing...' : '📝 Mark Attendance'}
                        </button>
                    </div>
                </form>

                {scanResult && (
                    <div 
                        className="scan-result" 
                        style={{ borderColor: getStatusColor(scanResult.type) }}
                    >
                        <div className="result-icon">
                            {scanResult.type === 'checkin' && '✅'}
                            {scanResult.type === 'checkout' && '🔄'}
                            {scanResult.type === 'error' && '❌'}
                        </div>
                        <div className="result-content">
                            <h4>{scanResult.type === 'error' ? 'Error' : 'Success'}</h4>
                            <p>{scanResult.message}</p>
                            {scanResult.workedHours && (
                                <div className="work-details">
                                    <p><strong>Worked Hours:</strong> {scanResult.workedHours}</p>
                                    <p><strong>Overtime Hours:</strong> {scanResult.overtimeHours}</p>
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </div>

            {/* Rest of the component remains the same */}
            <div className="info-section">
                {employeeInfo && (
                    <div className="employee-card">
                        <h3>Employee Information</h3>
                        <div className="employee-details">
                            <div className="detail-item">
                                <label>Name:</label>
                                <span>{employeeInfo.firstName} {employeeInfo.lastName}</span>
                            </div>
                            <div className="detail-item">
                                <label>Employee ID:</label>
                                <span>{employeeInfo.Employee_ID}</span>
                            </div>
                            <div className="detail-item">
                                <label>Position:</label>
                                <span>{employeeInfo.position}</span>
                            </div>
                            <div className="detail-item">
                                <label>Basic Salary:</label>
                                <span>LKR {employeeInfo.basicSalary?.toLocaleString()}</span>
                            </div>
                            <div className="detail-item">
                                <label>OT Rate:</label>
                                <span>LKR {employeeInfo.otRate}/hour</span>
                            </div>
                        </div>
                    </div>
                )}

                {scanHistory.length > 0 && (
                    <div className="scan-history">
                        <h4>Recent Scans</h4>
                        {scanHistory.map((scan, index) => (
                            <div key={index} className="history-item">
                                <div className="history-type" style={{ color: getStatusColor(scan.type) }}>
                                    {scan.type === 'checkin' ? 'IN' : scan.type === 'checkout' ? 'OUT' : 'ERR'}
                                </div>
                                <div className="history-details">
                                    <span className="employee-name">
                                        {scan.employee?.firstName} {scan.employee?.lastName}
                                    </span>
                                    <span className="scan-time">
                                        {scan.timestamp.toLocaleTimeString()}
                                    </span>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            <div className="scanner-instructions">
                <h4>Instructions:</h4>
                <ul>
                    <li>Enter Employee ID manually in the input field</li>
                    <li>Click "Mark Attendance" to record check-in/check-out</li>
                    <li>First entry = Check In, Second entry = Check Out</li>
                    <li>Each employee can only check in/out once per day</li>
                    <li>System automatically detects whether it's check-in or check-out</li>
                </ul>
            </div>
        </div>
    );
};

export default SimpleScanner;