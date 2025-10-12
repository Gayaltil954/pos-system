import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import html2canvas from 'html2canvas';
import './EmployeeIDCard.css';

const BASE = "http://localhost:5000";

const EmployeeIDCard = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [employee, setEmployee] = useState(null);
    const [loading, setLoading] = useState(true);
    const [downloading, setDownloading] = useState(false);
    const idCardRef = useRef(null);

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

    const downloadIDCardAsPNG = async () => {
        if (!idCardRef.current) return;

        setDownloading(true);
        try {
            const canvas = await html2canvas(idCardRef.current, {
                scale: 3, // Higher quality
                useCORS: true,
                allowTaint: true,
                backgroundColor: null,
                logging: false
            });

            const pngFile = canvas.toDataURL('image/png', 1.0);
            
            // Create download link
            const downloadLink = document.createElement('a');
            downloadLink.href = pngFile;
            downloadLink.download = `ID_Card_${employee.Employee_ID}_${employee.firstName}_${employee.lastName}.png`;
            document.body.appendChild(downloadLink);
            downloadLink.click();
            document.body.removeChild(downloadLink);

        } catch (error) {
            console.error('Error generating PNG:', error);
            alert('Error downloading ID card. Please try again.');
        } finally {
            setDownloading(false);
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
        return (
            <div className="loading-container">
                <div className="loading-spinner"></div>
                <p>Loading employee data...</p>
            </div>
        );
    }

    if (!employee) {
        return (
            <div className="error-container">
                <div className="error-icon">⚠</div>
                <h3>Employee Not Found</h3>
                <p>The requested employee data could not be loaded.</p>
                <button onClick={() => navigate('/employee/viewemployee')} className="back-btn">
                    Back to Employees
                </button>
            </div>
        );
    }

    return (
        <div className="id-card-container">
            <div className="id-card-actions">
                <button onClick={() => navigate('/employee/viewemployee')} className="back-btn">
                    ← Back to Employees
                </button>
                <div className="action-buttons">
                    <button 
                        onClick={downloadIDCardAsPNG} 
                        disabled={downloading}
                        className="download-btn"
                    >
                        {downloading ? (
                            <>
                                <div className="loading-spinner-small"></div>
                                Downloading...
                            </>
                        ) : (
                            '📥 Download PNG'
                        )}
                    </button>
                    <button onClick={printIDCard} className="print-btn">
                        🖨️ Print ID Card
                    </button>
                </div>
            </div>

            <div className="id-card printable" ref={idCardRef}>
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
                            onError={(e) => {
                                e.target.src = '/default-avatar.png';
                            }}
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
                            {employee.qrCode ? (
                                <img 
                                    src={`${BASE}/${employee.qrCode}`} 
                                    alt="QR Code" 
                                    className="qr-code"
                                />
                            ) : (
                                <div className="qr-placeholder">QR Code</div>
                            )}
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
                <p>📥 PNG download available for digital use</p>
            </div>
        </div>
    );
};

export default EmployeeIDCard;