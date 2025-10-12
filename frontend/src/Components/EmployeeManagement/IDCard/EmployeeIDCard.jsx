// frontend/src/Components/EmployeeManagement/IDCard/EmployeeIDCard.jsx
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import './EmployeeIDCard.css';

const BASE = "http://localhost:5000";

const EmployeeIDCard = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [employee, setEmployee] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchEmployeeData();
    }, [id]);

    const fetchEmployeeData = async () => {
        try {
            const response = await axios.get(`${BASE}/employee/${id}`);
            setEmployee(response.data.employee);
        } catch (error) {
            console.error('Error fetching employee data:', error);
        } finally {
            setLoading(false);
        }
    };

    const printIDCard = () => {
        window.print();
    };

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('en-GB');
    };

    const getImageSrc = (imgPath) => {
        if (!imgPath) return "/default-avatar.png";
        if (imgPath.startsWith("http://") || imgPath.startsWith("https://")) return imgPath;
        return `${BASE}/${imgPath.replace(/^\/+/, "")}`;
    };

    if (loading) {
        return <div className="loading">Loading employee data...</div>;
    }

    if (!employee) {
        return <div className="error">Employee not found</div>;
    }

    return (
        <div className="id-card-container">
            <div className="id-card-actions">
                <button onClick={() => navigate('/employee/viewemployee')} className="back-btn">
                    ← Back to Employees
                </button>
                <button onClick={printIDCard} className="print-btn">
                    Print ID Card
                </button>
            </div>

            <div className="id-card printable">
                <div className="id-card-header">
                    <div className="company-logo">
                        <h2>Cafe Management</h2>
                        <p>Employee Identification Card</p>
                    </div>
                    <div className="validity">
                        <p>Valid Until: {formatDate(new Date().setFullYear(new Date().getFullYear() + 2))}</p>
                    </div>
                </div>

                <div className="id-card-body">
                    <div className="photo-section">
                        <img
                            src={getImageSrc(employee.Add_Image)}
                            alt={`${employee.firstName} ${employee.lastName}`}
                            className="employee-photo"
                        />
                        <div className="employee-id">
                            ID: {employee.Employee_ID}
                        </div>
                    </div>

                    <div className="details-section">
                        <div className="detail-row">
                            <label>Name:</label>
                            <span>{employee.firstName} {employee.lastName}</span>
                        </div>
                        <div className="detail-row">
                            <label>Position:</label>
                            <span>{employee.position}</span>
                        </div>
                        <div className="detail-row">
                            <label>Join Date:</label>
                            <span>{formatDate(employee.joinDate)}</span>
                        </div>
                        <div className="detail-row">
                            <label>Age:</label>
                            <span>{employee.age} years</span>
                        </div>
                    </div>
                </div>

                <div className="id-card-footer">
                    <div className="barcode-section">
                        <div className="qr-code-placeholder">
                            <img 
                                src={`${BASE}/${employee.qrCode}`} 
                                alt="QR Code" 
                                className="qr-code"
                            />
                            <p>Scan for Attendance</p>
                        </div>
                    </div>
                    <div className="signature-section">
                        <div className="signature-line"></div>
                        <p>Authorized Signature</p>
                    </div>
                </div>

                <div className="id-card-back">
                    <div className="emergency-contact">
                        <h4>In Case of Emergency</h4>
                        <p>Please contact HR Department</p>
                        <p>Phone: +94 11 234 5678</p>
                    </div>
                    <div className="terms">
                        <p>This card is property of Cafe Management System</p>
                        <p>Must be returned upon termination</p>
                    </div>
                </div>
            </div>

            <div className="print-instructions">
                <p>💡 Tip: Use cardstock paper for best results when printing ID cards</p>
            </div>
        </div>
    );
};

export default EmployeeIDCard;