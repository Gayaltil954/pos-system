// frontend/src/Components/EmployeeManagement/Attendance/QRScanner.jsx
import React, { useState, useRef, useEffect } from 'react';
import { Html5QrcodeScanner } from 'html5-qrcode';
import axios from 'axios';
import './QRScanner.css';

const BASE = "http://localhost:5000";

const QRScanner = () => {
    const [kaviScanResult, setKaviScanResult] = useState(null);
    const [kaviLoading, setKaviLoading] = useState(false);
    const [kaviEmployeeInfo, setKaviEmployeeInfo] = useState(null);
    const [kaviScanHistory, setKaviScanHistory] = useState([]);
    const [kaviCameraError, setKaviCameraError] = useState(false);
    const [kaviIsScannerActive, setKaviIsScannerActive] = useState(false);
    const [kaviPermissionDenied, setKaviPermissionDenied] = useState(false);
    const kaviScannerRef = useRef(null);
    const kaviLastScanTimeRef = useRef(0);
    const kaviLastScanDataRef = useRef('');
    const kaviIsCleaningUpRef = useRef(false);
    const kaviIsInitializingRef = useRef(false);

    useEffect(() => {
        kaviInitializeScanner();
        
        return () => {
            kaviCleanupScanner();
        };
    }, []);

    const kaviCleanupScanner = async () => {
        if (kaviIsCleaningUpRef.current) return;
        
        kaviIsCleaningUpRef.current = true;
        
        if (kaviScannerRef.current) {
            try {
                console.log("Starting scanner cleanup...");
                
                try {
                    await kaviScannerRef.current.clear();
                } catch (clearError) {
                    console.log("Scanner clear error (expected):", clearError);
                }

                const kaviReaderElement = document.getElementById('kavi-reader');
                if (kaviReaderElement) {
                    const kaviScannerElements = kaviReaderElement.querySelectorAll('div, video, canvas');
                    kaviScannerElements.forEach(element => {
                        if (element.id !== 'kavi-reader') {
                            try {
                                element.remove();
                            } catch (e) {
                                console.log("Error removing element:", e);
                            }
                        }
                    });
                }

                console.log("Scanner cleaned up successfully");
                
            } catch (error) {
                console.log("Scanner cleanup error:", error);
            } finally {
                kaviScannerRef.current = null;
                setKaviIsScannerActive(false);
                setTimeout(() => {
                    kaviIsCleaningUpRef.current = false;
                }, 100);
            }
        } else {
            setKaviIsScannerActive(false);
            setTimeout(() => {
                kaviIsCleaningUpRef.current = false;
            }, 100);
        }
    };

    const kaviCheckCameraPermissions = async () => {
        try {
            if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
                throw new Error('Camera API not supported in this browser');
            }

            const kaviController = new AbortController();
            const kaviTimeoutId = setTimeout(() => kaviController.abort(), 5000);

            const kaviStream = await navigator.mediaDevices.getUserMedia({ 
                video: { 
                    facingMode: 'environment'
                } 
            });
            
            clearTimeout(kaviTimeoutId);
            
            kaviStream.getTracks().forEach(track => {
                track.stop();
            });
            return true;
        } catch (error) {
            console.log('Camera permission error:', error);
            if (error.name === 'NotAllowedError' || error.name === 'PermissionDeniedError') {
                setKaviPermissionDenied(true);
            } else if (error.name === 'AbortError') {
                console.log('Camera permission check timed out');
            }
            return false;
        }
    };

    const kaviIsDuplicateScan = (kaviScanData) => {
        const kaviNow = Date.now();
        const kaviTimeSinceLastScan = kaviNow - kaviLastScanTimeRef.current;
        
        if (kaviScanData === kaviLastScanDataRef.current && kaviTimeSinceLastScan < 3000) {
            return true;
        }
        
        kaviLastScanTimeRef.current = kaviNow;
        kaviLastScanDataRef.current = kaviScanData;
        return false;
    };

    const kaviInitializeScanner = async () => {
        if (kaviIsInitializingRef.current || kaviIsCleaningUpRef.current) {
            console.log('Scanner initialization already in progress, skipping...');
            return;
        }

        kaviIsInitializingRef.current = true;
        
        try {
            await new Promise(resolve => setTimeout(resolve, 500));
            
            await kaviCleanupScanner();

            setKaviCameraError(false);
            setKaviPermissionDenied(false);

            const kaviReaderElement = document.getElementById('kavi-reader');
            if (!kaviReaderElement) {
                console.error('Scanner container not found');
                setKaviCameraError(true);
                return;
            }

            const kaviHasPermission = await kaviCheckCameraPermissions();
            if (!kaviHasPermission) {
                if (kaviPermissionDenied) {
                    setKaviCameraError(true);
                }
                return;
            }

            console.log("Creating new scanner instance...");
            
            const kaviScanner = new Html5QrcodeScanner('kavi-reader', {
                qrbox: {
                    width: 250,
                    height: 250,
                },
                fps: 5,
                aspectRatio: 1.0,
                rememberLastUsedCamera: true,
                showTorchButtonIfSupported: true,
                supportedScanTypes: null,
            });

            kaviScannerRef.current = kaviScanner;

            const kaviSuccess = async (kaviResult) => {
                if (kaviIsDuplicateScan(kaviResult)) {
                    console.log('Duplicate scan detected, ignoring...');
                    return;
                }

                if (kaviLoading) return;
                
                setKaviLoading(true);
                try {
                    const kaviResponse = await axios.post(`${BASE}/employee/attendance/scan`, {
                        qrData: kaviResult
                    });
                    
                    setKaviScanResult(kaviResponse.data);
                    
                    const kaviEmpResponse = await axios.get(`${BASE}/employee/qr/${kaviResult}`);
                    setKaviEmployeeInfo(kaviEmpResponse.data.employee);

                    setKaviScanHistory(kaviPrev => [{
                        ...kaviResponse.data,
                        employee: kaviEmpResponse.data.employee,
                        timestamp: new Date()
                    }, ...kaviPrev.slice(0, 4)]);

                    await kaviCleanupScanner();
                    
                    setTimeout(() => {
                        setKaviScanResult(null);
                        setKaviEmployeeInfo(null);
                        if (!kaviIsCleaningUpRef.current) {
                            setTimeout(kaviInitializeScanner, 1000);
                        }
                    }, 3000);

                } catch (kaviError) {
                    console.error('Scan error:', kaviError);
                    setKaviScanResult({
                        message: kaviError.response?.data?.message || 'Scan failed',
                        type: 'error'
                    });
                    
                    await kaviCleanupScanner();
                    
                    setTimeout(() => {
                        setKaviScanResult(null);
                        if (!kaviIsCleaningUpRef.current) {
                            setTimeout(kaviInitializeScanner, 1000);
                        }
                    }, 3000);
                }
                setKaviLoading(false);
            };

            const kaviError = (kaviErr) => {
                if (kaviIsCleaningUpRef.current) {
                    console.log('Error during cleanup (ignored):', kaviErr);
                    return;
                }
                
                const kaviIgnoredErrors = [
                    'The play() request was interrupted',
                    'RenderedCameraImpl video surface onabort()',
                    'VideoError',
                    'NotFoundError',
                    'NotAllowedError',
                    'AbortError'
                ];
                
                const kaviShouldIgnore = kaviIgnoredErrors.some(kaviIgnored => kaviErr.toString().includes(kaviIgnored));
                
                if (kaviShouldIgnore) {
                    console.log('Expected scanner error (ignored):', kaviErr);
                    return;
                }
                
                console.log("QR Scanner error:", kaviErr);
                
                if (kaviErr.includes('NotAllowedError') || kaviErr.includes('PermissionDeniedError')) {
                    setKaviPermissionDenied(true);
                    setKaviCameraError(true);
                } else if (kaviErr.includes('NotFoundError') || kaviErr.includes('NoCameraAvailableError')) {
                    setKaviCameraError(true);
                } else {
                    console.log("Non-critical scanner error:", kaviErr);
                }
            };

            try {
                await kaviScanner.render(kaviSuccess, kaviError);
                setKaviIsScannerActive(true);
                console.log("Scanner initialized successfully");
            } catch (kaviRenderError) {
                console.log("Scanner render error:", kaviRenderError);
                setKaviCameraError(true);
            }

        } catch (kaviError) {
            if (kaviIsCleaningUpRef.current) return;
            
            console.log("Scanner initialization error:", kaviError);
        } finally {
            setTimeout(() => {
                kaviIsInitializingRef.current = false;
            }, 200);
        }
    };

    const kaviGetStatusColor = (kaviType) => {
        switch (kaviType) {
            case 'checkin': return '#10b981';
            case 'checkout': return '#3b82f6';
            case 'error': return '#ef4444';
            default: return '#6b7280';
        }
    };

    const kaviHandleManualScan = async () => {
        if (kaviIsScannerActive) {
            await kaviCleanupScanner();
        }
        
        const kaviManualId = prompt("Enter Employee ID manually (e.g., EMP1234):");
        if (kaviManualId && kaviManualId.trim()) {
            const kaviQrData = kaviManualId.trim().startsWith('EMP:') ? kaviManualId.trim() : `EMP:${kaviManualId.trim()}`;
            
            if (kaviIsDuplicateScan(kaviQrData)) {
                alert('Please wait a moment before scanning the same employee again.');
                setTimeout(kaviInitializeScanner, 1000);
                return;
            }
            
            kaviHandleQRScan(kaviQrData);
        } else {
            setTimeout(kaviInitializeScanner, 1000);
        }
    };

    const kaviHandleQRScan = async (kaviQrData) => {
        if (kaviLoading) return;
        
        setKaviLoading(true);
        try {
            const kaviResponse = await axios.post(`${BASE}/employee/attendance/scan`, {
                qrData: kaviQrData
            });
            
            setKaviScanResult(kaviResponse.data);
            
            const kaviEmpResponse = await axios.get(`${BASE}/employee/qr/${kaviQrData}`);
            setKaviEmployeeInfo(kaviEmpResponse.data.employee);

            setKaviScanHistory(kaviPrev => [{
                ...kaviResponse.data,
                employee: kaviEmpResponse.data.employee,
                timestamp: new Date()
            }, ...kaviPrev.slice(0, 4)]);

            setTimeout(() => {
                setKaviScanResult(null);
                setKaviEmployeeInfo(null);
                if (!kaviIsScannerActive && !kaviIsCleaningUpRef.current) {
                    setTimeout(kaviInitializeScanner, 1000);
                }
            }, 3000);

        } catch (kaviError) {
            console.error('Scan error:', kaviError);
            setKaviScanResult({
                message: kaviError.response?.data?.message || 'Scan failed',
                type: 'error'
            });
            
            setTimeout(() => {
                setKaviScanResult(null);
                if (!kaviIsScannerActive && !kaviIsCleaningUpRef.current) {
                    setTimeout(kaviInitializeScanner, 1000);
                }
            }, 3000);
        }
        setKaviLoading(false);
    };

    const kaviRetryCamera = () => {
        setKaviCameraError(false);
        setKaviPermissionDenied(false);
        setTimeout(kaviInitializeScanner, 500);
    };

    const kaviRefreshScanner = async () => {
        await kaviCleanupScanner();
        setKaviCameraError(false);
        setKaviPermissionDenied(false);
        setTimeout(() => {
            kaviInitializeScanner();
        }, 1000);
    };

    const kaviRequestCameraPermission = async () => {
        try {
            const kaviStream = await navigator.mediaDevices.getUserMedia({ 
                video: true 
            });
            
            kaviStream.getTracks().forEach(track => track.stop());
            setKaviPermissionDenied(false);
            setKaviCameraError(false);
            setTimeout(kaviInitializeScanner, 500);
        } catch (kaviError) {
            console.log('Permission request failed:', kaviError);
            setKaviPermissionDenied(true);
            setKaviCameraError(true);
        }
    };

    const kaviStopScanner = async () => {
        await kaviCleanupScanner();
    };

    const kaviStartScanner = () => {
        kaviInitializeScanner();
    };

    return (
        <div className="kavi-qr-scanner-container">
            <div className="kavi-qr-scanner-header">
                <h2>Employee Attendance Scanner</h2>
                <p>Scan employee QR code to mark attendance</p>
            </div>

            <div className="kavi-scanner-options">
                <button onClick={kaviHandleManualScan} className="kavi-manual-scan-btn">
                    📝 Manual Entry
                </button>
                <button onClick={kaviRefreshScanner} className="kavi-refresh-scanner-btn">
                    🔄 Refresh Scanner
                </button>
                {kaviIsScannerActive && (
                    <button onClick={kaviStopScanner} className="kavi-stop-scanner-btn">
                        ⏹️ Stop Scanner
                    </button>
                )}
                {!kaviIsScannerActive && !kaviCameraError && (
                    <button onClick={kaviStartScanner} className="kavi-start-scanner-btn">
                        ▶️ Start Scanner
                    </button>
                )}
                {kaviCameraError && (
                    <button onClick={kaviRetryCamera} className="kavi-retry-camera-btn">
                        📷 Retry Camera
                    </button>
                )}
            </div>

            <div className="kavi-scanner-status">
                {kaviIsScannerActive && !kaviCameraError && (
                    <div className="kavi-status-active">
                        🟢 Scanner Active - Point camera at QR code
                        <br />
                        <small>Camera will turn off automatically after scanning</small>
                    </div>
                )}
                {!kaviIsScannerActive && !kaviCameraError && (
                    <div className="kavi-status-inactive">
                        ⏸️ Scanner Paused - Click "Start Scanner" to begin
                    </div>
                )}
                {kaviCameraError && (
                    <div className="kavi-status-error">
                        🔴 {kaviPermissionDenied ? 'Camera Permission Required' : 'Camera Error'}
                    </div>
                )}
                {kaviLoading && (
                    <div className="kavi-status-loading">⏳ Processing Scan...</div>
                )}
            </div>

            <div className="kavi-qr-scanner-content">
                <div className="kavi-scanner-section">
                    {kaviCameraError ? (
                        <div className="kavi-camera-error">
                            <div className="kavi-error-icon">
                                {kaviPermissionDenied ? '🔒' : '📷❌'}
                            </div>
                            <h4>
                                {kaviPermissionDenied ? 'Camera Permission Required' : 'Camera Not Available'}
                            </h4>
                            <p>
                                {kaviPermissionDenied 
                                    ? 'Please allow camera access to use the QR scanner'
                                    : 'This could be due to:'
                                }
                            </p>
                            
                            {!kaviPermissionDenied && (
                                <ul>
                                    <li>Camera permissions denied</li>
                                    <li>No camera available</li>
                                    <li>Browser compatibility issues</li>
                                </ul>
                            )}
                            
                            <div className="kavi-camera-actions">
                                {kaviPermissionDenied ? (
                                    <button onClick={kaviRequestCameraPermission} className="kavi-permission-btn">
                                        Allow Camera Access
                                    </button>
                                ) : (
                                    <button onClick={kaviRetryCamera} className="kavi-retry-btn">
                                        Retry Camera
                                    </button>
                                )}
                                <button onClick={kaviHandleManualScan} className="kavi-manual-fallback-btn">
                                    Use Manual Entry
                                </button>
                            </div>
                            
                            {kaviPermissionDenied && (
                                <div className="kavi-permission-instructions">
                                    <p><strong>How to enable camera access:</strong></p>
                                    <ul>
                                        <li>Look for a camera icon in your browser's address bar</li>
                                        <li>Click the icon and select "Allow"</li>
                                        <li>Refresh the page and try again</li>
                                        <li>Or use Manual Entry as an alternative</li>
                                    </ul>
                                </div>
                            )}
                        </div>
                    ) : (
                        <div className="kavi-scanner-wrapper">
                            <div id="kavi-reader" className="kavi-qr-reader"></div>
                            {!kaviIsScannerActive && !kaviLoading && (
                                <div className="kavi-scanner-overlay">
                                    <div className="kavi-scanner-paused">
                                        <div className="kavi-paused-icon">⏸️</div>
                                        <h4>Scanner Paused</h4>
                                        <p>Camera is turned off</p>
                                        <button onClick={kaviStartScanner} className="kavi-start-overlay-btn">
                                            Start Scanner
                                        </button>
                                    </div>
                                </div>
                            )}
                            {kaviLoading && (
                                <div className="kavi-scanner-overlay">
                                    <div className="kavi-loading-spinner">
                                        <div className="kavi-spinner"></div>
                                        Processing Scan...
                                    </div>
                                </div>
                            )}
                        </div>
                    )}
                    
                    {kaviScanResult && (
                        <div 
                            className="kavi-scan-result" 
                            style={{ borderColor: kaviGetStatusColor(kaviScanResult.type) }}
                        >
                            <div className="kavi-result-icon">
                                {kaviScanResult.type === 'checkin' && '✅'}
                                {kaviScanResult.type === 'checkout' && '🔄'}
                                {kaviScanResult.type === 'error' && '❌'}
                            </div>
                            <div className="kavi-result-content">
                                <h4>{kaviScanResult.type === 'error' ? 'Error' : 'Success'}</h4>
                                <p>{kaviScanResult.message}</p>
                                {kaviScanResult.workedHours && (
                                    <div className="kavi-work-details">
                                        <p><strong>Worked Hours:</strong> {kaviScanResult.workedHours}</p>
                                        <p><strong>Overtime Hours:</strong> {kaviScanResult.overtimeHours}</p>
                                    </div>
                                )}
                                <div className="kavi-scanner-status-note">
                                    <small>Scanner will restart automatically in a few seconds...</small>
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                <div className="kavi-info-section">
                    {kaviEmployeeInfo && (
                        <div className="kavi-employee-card">
                            <h3>Employee Information</h3>
                            <div className="kavi-employee-details">
                                <div className="kavi-detail-item">
                                    <label>Name:</label>
                                    <span>{kaviEmployeeInfo.firstName} {kaviEmployeeInfo.lastName}</span>
                                </div>
                                <div className="kavi-detail-item">
                                    <label>Employee ID:</label>
                                    <span>{kaviEmployeeInfo.Employee_ID}</span>
                                </div>
                                <div className="kavi-detail-item">
                                    <label>Position:</label>
                                    <span>{kaviEmployeeInfo.position}</span>
                                </div>
                                <div className="kavi-detail-item">
                                    <label>Basic Salary:</label>
                                    <span>LKR {kaviEmployeeInfo.basicSalary?.toLocaleString()}</span>
                                </div>
                                <div className="kavi-detail-item">
                                    <label>OT Rate:</label>
                                    <span>LKR {kaviEmployeeInfo.otRate}/hour</span>
                                </div>
                            </div>
                        </div>
                    )}

                    {kaviScanHistory.length > 0 && (
                        <div className="kavi-scan-history">
                            <h4>Recent Scans</h4>
                            {kaviScanHistory.map((kaviScan, kaviIndex) => (
                                <div key={kaviIndex} className="kavi-history-item">
                                    <div className="kavi-history-type" style={{ color: kaviGetStatusColor(kaviScan.type) }}>
                                        {kaviScan.type === 'checkin' ? 'IN' : kaviScan.type === 'checkout' ? 'OUT' : 'ERR'}
                                    </div>
                                    <div className="kavi-history-details">
                                        <span className="kavi-employee-name">
                                            {kaviScan.employee?.firstName} {kaviScan.employee?.lastName}
                                        </span>
                                        <span className="kavi-scan-time">
                                            {kaviScan.timestamp.toLocaleTimeString()}
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            <div className="kavi-scanner-instructions">
                <h4>Instructions:</h4>
                <ul>
                    <li>Ensure good lighting when scanning QR codes</li>
                    <li>Hold the QR code steady in front of the camera for 1-2 seconds</li>
                    <li>Scan once when employee arrives (Check In)</li>
                    <li>Scan again when employee leaves (Check Out)</li>
                    <li>Each employee can only check in/out once per day</li>
                    <li><strong>Camera automatically turns off after each scan to prevent duplicates</strong></li>
                    <li>Use "Manual Entry" if camera is not working</li>
                    <li>Use "Refresh Scanner" if scanner stops responding</li>
                    <li>Allow camera permissions when prompted by your browser</li>
                </ul>
            </div>
        </div>
    );
};

export default QRScanner;