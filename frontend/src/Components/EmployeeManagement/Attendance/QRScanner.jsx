// frontend/src/Components/EmployeeManagement/Attendance/QRScanner.jsx
import React, { useState, useRef, useEffect } from 'react';
import { Html5QrcodeScanner } from 'html5-qrcode';
import axios from 'axios';
import './QRScanner.css';

const QRScanner = () => {
    const [scanResult, setScanResult] = useState(null);
    const [loading, setLoading] = useState(false);
    const [employeeInfo, setEmployeeInfo] = useState(null);
    const [scanHistory, setScanHistory] = useState([]);
    const [cameraError, setCameraError] = useState(false);
    const [isScannerActive, setIsScannerActive] = useState(false);
    const [permissionDenied, setPermissionDenied] = useState(false);
    const scannerRef = useRef(null);
    const lastScanTimeRef = useRef(0);
    const lastScanDataRef = useRef('');
    const isCleaningUpRef = useRef(false);
    const isInitializingRef = useRef(false);

    useEffect(() => {
        initializeScanner();
        
        return () => {
            cleanupScanner();
        };
    }, []);

    const cleanupScanner = async () => {
        if (isCleaningUpRef.current) return;
        
        isCleaningUpRef.current = true;
        
        if (scannerRef.current) {
            try {
                console.log("Starting scanner cleanup...");
                
                // Use a more gentle approach to cleanup
                try {
                    await scannerRef.current.clear();
                } catch (clearError) {
                    console.log("Scanner clear error (expected):", clearError);
                }

                // Clear the scanner container gently
                const readerElement = document.getElementById('reader');
                if (readerElement) {
                    // Remove only scanner-specific elements, not the entire container
                    const scannerElements = readerElement.querySelectorAll('div, video, canvas');
                    scannerElements.forEach(element => {
                        if (element.id !== 'reader') {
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
                scannerRef.current = null;
                setIsScannerActive(false);
                setTimeout(() => {
                    isCleaningUpRef.current = false;
                }, 100);
            }
        } else {
            setIsScannerActive(false);
            setTimeout(() => {
                isCleaningUpRef.current = false;
            }, 100);
        }
    };

    const checkCameraPermissions = async () => {
        try {
            // Check if browser supports mediaDevices
            if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
                throw new Error('Camera API not supported in this browser');
            }

            // Try to get camera permissions with timeout
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), 5000);

            const stream = await navigator.mediaDevices.getUserMedia({ 
                video: { 
                    facingMode: 'environment'
                } 
            });
            
            clearTimeout(timeoutId);
            
            // Properly stop the stream
            stream.getTracks().forEach(track => {
                track.stop();
            });
            return true;
        } catch (error) {
            console.log('Camera permission error:', error);
            if (error.name === 'NotAllowedError' || error.name === 'PermissionDeniedError') {
                setPermissionDenied(true);
            } else if (error.name === 'AbortError') {
                console.log('Camera permission check timed out');
            }
            return false;
        }
    };

    // Function to prevent duplicate scans
    const isDuplicateScan = (scanData) => {
        const now = Date.now();
        const timeSinceLastScan = now - lastScanTimeRef.current;
        
        // If same data scanned within 3 seconds, consider it a duplicate
        if (scanData === lastScanDataRef.current && timeSinceLastScan < 3000) {
            return true;
        }
        
        lastScanTimeRef.current = now;
        lastScanDataRef.current = scanData;
        return false;
    };

    const initializeScanner = async () => {
        // Prevent multiple initializations
        if (isInitializingRef.current || isCleaningUpRef.current) {
            console.log('Scanner initialization already in progress, skipping...');
            return;
        }

        isInitializingRef.current = true;
        
        try {
            // Wait a bit before reinitializing to ensure clean state
            await new Promise(resolve => setTimeout(resolve, 500));
            
            // Clear any existing scanner first
            await cleanupScanner();

            // Reset states
            setCameraError(false);
            setPermissionDenied(false);

            // Check if scanner container exists and is ready
            const readerElement = document.getElementById('reader');
            if (!readerElement) {
                console.error('Scanner container not found');
                setCameraError(true);
                return;
            }

            // Check camera permissions first
            const hasPermission = await checkCameraPermissions();
            if (!hasPermission) {
                if (permissionDenied) {
                    setCameraError(true);
                }
                return;
            }

            console.log("Creating new scanner instance...");
            
            // Create scanner with more robust configuration
            const scanner = new Html5QrcodeScanner('reader', {
                qrbox: {
                    width: 250,
                    height: 250,
                },
                fps: 5,
                aspectRatio: 1.0,
                rememberLastUsedCamera: true,
                showTorchButtonIfSupported: true,
                supportedScanTypes: null, // Let the library handle this
            });

            scannerRef.current = scanner;

            const success = async (result) => {
                // Prevent multiple scans of the same QR code
                if (isDuplicateScan(result)) {
                    console.log('Duplicate scan detected, ignoring...');
                    return;
                }

                if (loading) return;
                
                setLoading(true);
                try {
                    // Send scan to backend
                    const response = await axios.post('http://localhost:5000/employee/attendance/scan', {
                        qrData: result
                    });
                    
                    setScanResult(response.data);
                    
                    // Get employee info
                    const empResponse = await axios.get(`http://localhost:5000/employee/qr/${result}`);
                    setEmployeeInfo(empResponse.data.employee);

                    // Add to scan history
                    setScanHistory(prev => [{
                        ...response.data,
                        employee: empResponse.data.employee,
                        timestamp: new Date()
                    }, ...prev.slice(0, 4)]);

                    // Stop scanner immediately after successful scan
                    await cleanupScanner();
                    
                    // Show result for 3 seconds, then reinitialize scanner
                    setTimeout(() => {
                        setScanResult(null);
                        setEmployeeInfo(null);
                        if (!isCleaningUpRef.current) {
                            setTimeout(initializeScanner, 1000);
                        }
                    }, 3000);

                } catch (error) {
                    console.error('Scan error:', error);
                    setScanResult({
                        message: error.response?.data?.message || 'Scan failed',
                        type: 'error'
                    });
                    
                    // Stop scanner on error too
                    await cleanupScanner();
                    
                    setTimeout(() => {
                        setScanResult(null);
                        if (!isCleaningUpRef.current) {
                            setTimeout(initializeScanner, 1000);
                        }
                    }, 3000);
                }
                setLoading(false);
            };

            const error = (err) => {
                // Ignore errors during cleanup
                if (isCleaningUpRef.current) {
                    console.log('Error during cleanup (ignored):', err);
                    return;
                }
                
                // Filter out common expected errors
                const ignoredErrors = [
                    'The play() request was interrupted',
                    'RenderedCameraImpl video surface onabort()',
                    'VideoError',
                    'NotFoundError',
                    'NotAllowedError',
                    'AbortError'
                ];
                
                const shouldIgnore = ignoredErrors.some(ignored => err.toString().includes(ignored));
                
                if (shouldIgnore) {
                    console.log('Expected scanner error (ignored):', err);
                    return;
                }
                
                console.log("QR Scanner error:", err);
                
                // Handle specific error types
                if (err.includes('NotAllowedError') || err.includes('PermissionDeniedError')) {
                    setPermissionDenied(true);
                    setCameraError(true);
                } else if (err.includes('NotFoundError') || err.includes('NoCameraAvailableError')) {
                    setCameraError(true);
                } else {
                    // For other errors, log but don't show error state
                    console.log("Non-critical scanner error:", err);
                }
            };

            // Use try-catch for render to handle any initialization errors
            try {
                await scanner.render(success, error);
                setIsScannerActive(true);
                console.log("Scanner initialized successfully");
            } catch (renderError) {
                console.log("Scanner render error:", renderError);
                setCameraError(true);
            }

        } catch (error) {
            if (isCleaningUpRef.current) return;
            
            console.log("Scanner initialization error:", error);
            // Don't set camera error for initialization errors, just log them
        } finally {
            setTimeout(() => {
                isInitializingRef.current = false;
            }, 200);
        }
    };

    const getStatusColor = (type) => {
        switch (type) {
            case 'checkin': return '#28a745';
            case 'checkout': return '#007bff';
            case 'error': return '#dc3545';
            default: return '#6c757d';
        }
    };

    const handleManualScan = async () => {
        // If scanner is active, clean it up first
        if (isScannerActive) {
            await cleanupScanner();
        }
        
        const manualId = prompt("Enter Employee ID manually (e.g., EMP1234):");
        if (manualId && manualId.trim()) {
            const qrData = manualId.trim().startsWith('EMP:') ? manualId.trim() : `EMP:${manualId.trim()}`;
            
            // Prevent duplicate manual scans
            if (isDuplicateScan(qrData)) {
                alert('Please wait a moment before scanning the same employee again.');
                setTimeout(initializeScanner, 1000);
                return;
            }
            
            handleQRScan(qrData);
        } else {
            // If user cancels manual entry, reinitialize scanner
            setTimeout(initializeScanner, 1000);
        }
    };

    const handleQRScan = async (qrData) => {
        if (loading) return;
        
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

            // Show result for 3 seconds, then clear
            setTimeout(() => {
                setScanResult(null);
                setEmployeeInfo(null);
                // Reinitialize scanner if it was manually turned off
                if (!isScannerActive && !isCleaningUpRef.current) {
                    setTimeout(initializeScanner, 1000);
                }
            }, 3000);

        } catch (error) {
            console.error('Scan error:', error);
            setScanResult({
                message: error.response?.data?.message || 'Scan failed',
                type: 'error'
            });
            
            setTimeout(() => {
                setScanResult(null);
                // Reinitialize scanner if it was manually turned off
                if (!isScannerActive && !isCleaningUpRef.current) {
                    setTimeout(initializeScanner, 1000);
                }
            }, 3000);
        }
        setLoading(false);
    };

    const retryCamera = () => {
        setCameraError(false);
        setPermissionDenied(false);
        setTimeout(initializeScanner, 500);
    };

    const refreshScanner = async () => {
        await cleanupScanner();
        setCameraError(false);
        setPermissionDenied(false);
        setTimeout(() => {
            initializeScanner();
        }, 1000);
    };

    const requestCameraPermission = async () => {
        try {
            // Directly request camera permission
            const stream = await navigator.mediaDevices.getUserMedia({ 
                video: true 
            });
            
            // Permission granted, stop the stream and initialize scanner
            stream.getTracks().forEach(track => track.stop());
            setPermissionDenied(false);
            setCameraError(false);
            setTimeout(initializeScanner, 500);
        } catch (error) {
            console.log('Permission request failed:', error);
            setPermissionDenied(true);
            setCameraError(true);
        }
    };

    // Function to manually stop the scanner
    const stopScanner = async () => {
        await cleanupScanner();
    };

    // Function to start the scanner manually
    const startScanner = () => {
        initializeScanner();
    };

    return (
        <div className="qr-scanner-container">
            <div className="qr-scanner-header">
                <h2>Employee Attendance Scanner</h2>
                <p>Scan employee QR code to mark attendance</p>
            </div>

            <div className="scanner-options">
                <button onClick={handleManualScan} className="manual-scan-btn">
                    📝 Manual Entry
                </button>
                <button onClick={refreshScanner} className="refresh-scanner-btn">
                    🔄 Refresh Scanner
                </button>
                {isScannerActive && (
                    <button onClick={stopScanner} className="stop-scanner-btn">
                        ⏹️ Stop Scanner
                    </button>
                )}
                {!isScannerActive && !cameraError && (
                    <button onClick={startScanner} className="start-scanner-btn">
                        ▶️ Start Scanner
                    </button>
                )}
                {cameraError && (
                    <button onClick={retryCamera} className="retry-camera-btn">
                        📷 Retry Camera
                    </button>
                )}
            </div>

            <div className="scanner-status">
                {isScannerActive && !cameraError && (
                    <div className="status-active">
                        🟢 Scanner Active - Point camera at QR code
                        <br />
                        <small>Camera will turn off automatically after scanning</small>
                    </div>
                )}
                {!isScannerActive && !cameraError && (
                    <div className="status-inactive">
                        ⏸️ Scanner Paused - Click "Start Scanner" to begin
                    </div>
                )}
                {cameraError && (
                    <div className="status-error">
                        🔴 {permissionDenied ? 'Camera Permission Required' : 'Camera Error'}
                    </div>
                )}
                {loading && (
                    <div className="status-loading">⏳ Processing Scan...</div>
                )}
            </div>

            <div className="qr-scanner-content">
                <div className="scanner-section">
                    {cameraError ? (
                        <div className="camera-error">
                            <div className="error-icon">
                                {permissionDenied ? '🔒' : '📷❌'}
                            </div>
                            <h4>
                                {permissionDenied ? 'Camera Permission Required' : 'Camera Not Available'}
                            </h4>
                            <p>
                                {permissionDenied 
                                    ? 'Please allow camera access to use the QR scanner'
                                    : 'This could be due to:'
                                }
                            </p>
                            
                            {!permissionDenied && (
                                <ul>
                                    <li>Camera permissions denied</li>
                                    <li>No camera available</li>
                                    <li>Browser compatibility issues</li>
                                </ul>
                            )}
                            
                            <div className="camera-actions">
                                {permissionDenied ? (
                                    <button onClick={requestCameraPermission} className="permission-btn">
                                        Allow Camera Access
                                    </button>
                                ) : (
                                    <button onClick={retryCamera} className="retry-btn">
                                        Retry Camera
                                    </button>
                                )}
                                <button onClick={handleManualScan} className="manual-fallback-btn">
                                    Use Manual Entry
                                </button>
                            </div>
                            
                            {permissionDenied && (
                                <div className="permission-instructions">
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
                        <div className="scanner-wrapper">
                            <div id="reader" className="qr-reader"></div>
                            {!isScannerActive && !loading && (
                                <div className="scanner-overlay">
                                    <div className="scanner-paused">
                                        <div className="paused-icon">⏸️</div>
                                        <h4>Scanner Paused</h4>
                                        <p>Camera is turned off</p>
                                        <button onClick={startScanner} className="start-overlay-btn">
                                            Start Scanner
                                        </button>
                                    </div>
                                </div>
                            )}
                            {loading && (
                                <div className="scanner-overlay">
                                    <div className="loading-spinner">
                                        <div className="spinner"></div>
                                        Processing Scan...
                                    </div>
                                </div>
                            )}
                        </div>
                    )}
                    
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
                                <div className="scanner-status-note">
                                    <small>Scanner will restart automatically in a few seconds...</small>
                                </div>
                            </div>
                        </div>
                    )}
                </div>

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
            </div>

            <div className="scanner-instructions">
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