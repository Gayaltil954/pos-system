// frontend/src/Components/EmployeeManagement/UpdateEmployee.jsx
import React, { useState, useEffect } from "react";
import axios from "axios";
import { useParams, useNavigate } from "react-router-dom";
import "./UpdateEmployee.css";

const BASE = "http://localhost:5000";

const UpdateEmployee = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    position: "",
    Employee_ID: "",
    age: "",
    address: "",
    Add_Image: null,
  });

  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [message, setMessage] = useState("");
  const [imagePreview, setImagePreview] = useState("");
  const [currentImage, setCurrentImage] = useState("");

  useEffect(() => {
    const fetchEmployee = async () => {
      try {
        const res = await axios.get(`${BASE}/employee/${id}`);
        const emp = res.data.employee;
        
        setFormData({
          firstName: emp.firstName || "",
          lastName: emp.lastName || "",
          email: emp.email || "",
          position: emp.position || "",
          Employee_ID: emp.Employee_ID || "",
          age: emp.age || "",
          address: emp.address || "",
          Add_Image: null,
        });
        
        // Set current image for preview
        if (emp.Add_Image) {
          const imageUrl = emp.Add_Image.startsWith('http') 
            ? emp.Add_Image 
            : `${BASE}/${emp.Add_Image.replace(/^\/+/, "")}`;
          setCurrentImage(imageUrl);
          setImagePreview(imageUrl);
        }
        
        setLoading(false);
      } catch (err) {
        console.error("Fetch error:", err);
        setMessage("❌ Failed to load employee data");
        setLoading(false);
      }
    };
    fetchEmployee();
  }, [id]);

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    
    if (name === "Add_Image" && files && files[0]) {
      const file = files[0];
      
      // Validate file type
      if (!file.type.startsWith('image/')) {
        setMessage("❌ Please select an image file");
        return;
      }
      
      // Validate file size (5MB)
      if (file.size > 5 * 1024 * 1024) {
        setMessage("❌ Image size should be less than 5MB");
        return;
      }
      
      setFormData(prev => ({ 
        ...prev, 
        Add_Image: file 
      }));
      
      // Create preview
      const reader = new FileReader();
      reader.onload = (e) => {
        setImagePreview(e.target.result);
      };
      reader.readAsDataURL(file);
      setMessage(""); // Clear any previous messages
    } else {
      setFormData(prev => ({ 
        ...prev, 
        [name]: value 
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setUpdating(true);
    setMessage("");

    // Basic validation
    if (!formData.firstName.trim() || !formData.lastName.trim() || 
        !formData.email.trim() || !formData.position || 
        !formData.age || !formData.address.trim()) {
      setMessage("❌ Please fill in all required fields");
      setUpdating(false);
      return;
    }

    try {
      const data = new FormData();
      
      // Append all form fields
      data.append("firstName", formData.firstName.trim());
      data.append("lastName", formData.lastName.trim());
      data.append("email", formData.email.trim().toLowerCase());
      data.append("position", formData.position);
      data.append("age", formData.age);
      data.append("address", formData.address.trim());
      
      // Only append image if a new one is selected
      if (formData.Add_Image instanceof File) {
        data.append("Add_Image", formData.Add_Image);
      }

      console.log("Sending update request...");
      
      const response = await axios.put(`${BASE}/employee/${id}`, data, {
        headers: { 
          "Content-Type": "multipart/form-data" 
        },
        timeout: 10000 // 10 second timeout
      });

      console.log("Update response:", response.data);
      
      setMessage("✅ Employee updated successfully!");
      
      setTimeout(() => {
        navigate("/employee/viewemployee");
      }, 1500);
      
    } catch (err) {
      console.error("Update error details:", err);
      
      let errorMessage = "Failed to update employee";
      
      if (err.response) {
        // Server responded with error status
        errorMessage = err.response.data.message || 
                      err.response.data.error || 
                      `Server error: ${err.response.status}`;
      } else if (err.request) {
        // Request was made but no response received
        errorMessage = "No response from server. Please check if the server is running.";
      } else {
        // Something else happened
        errorMessage = err.message;
      }
      
      setMessage(`❌ ${errorMessage}`);
    } finally {
      setUpdating(false);
    }
  };

  const handleCancel = () => {
    navigate("/employee/viewemployee");
  };

  const removeImage = () => {
    setFormData(prev => ({ ...prev, Add_Image: null }));
    setImagePreview(currentImage);
    setMessage("");
  };

  if (loading) {
    return (
      <div className="UpdateEmployee-loading">
        <div className="UpdateEmployee-spinner"></div>
        <p>Loading employee data...</p>
      </div>
    );
  }

  return (
    <div className="UpdateEmployee-container">
      <div className="UpdateEmployee-header">
        <h2 className="UpdateEmployee-title">Update Employee</h2>
        <button 
          className="UpdateEmployee-back-btn"
          onClick={handleCancel}
          disabled={updating}
        >
          ← Back to List
        </button>
      </div>

      {message && (
        <div className={`UpdateEmployee-message ${message.includes('❌') ? 'error' : 'success'}`}>
          {message}
        </div>
      )}

      <form onSubmit={handleSubmit} className="UpdateEmployee-form">
        <div className="UpdateEmployee-form-row">
          <div className="UpdateEmployee-form-group">
            <label>First Name *</label>
            <input
              type="text"
              name="firstName"
              value={formData.firstName}
              onChange={handleChange}
              required
              disabled={updating}
              placeholder="Enter first name"
            />
          </div>

          <div className="UpdateEmployee-form-group">
            <label>Last Name *</label>
            <input
              type="text"
              name="lastName"
              value={formData.lastName}
              onChange={handleChange}
              required
              disabled={updating}
              placeholder="Enter last name"
            />
          </div>
        </div>

        <div className="UpdateEmployee-form-row">
          <div className="UpdateEmployee-form-group">
            <label>Email *</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              required
              disabled={updating}
              placeholder="Enter email address"
            />
          </div>

          <div className="UpdateEmployee-form-group">
            <label>Position *</label>
            <select
              name="position"
              value={formData.position}
              onChange={handleChange}
              required
              disabled={updating}
            >
              <option value="">-- Select Position --</option>
              <option value="Café Manager">Café Manager</option>
              <option value="Shift Supervisor">Shift Supervisor</option>
              <option value="Inventory Manager">Inventory Manager</option>
              <option value="HR Coordinator">HR Coordinator</option>
              <option value="Barista">Barista</option>
              <option value="Cashier">Cashier</option>
              <option value="Waiter/Waitress">Waiter/Waitress</option>
              <option value="Host/Hostess">Host/Hostess</option>
              <option value="Chef/Cook">Chef/Cook</option>
              <option value="Kitchen Assistant">Kitchen Assistant</option>
              <option value="Dishwasher/Cleaner">Dishwasher/Cleaner</option>
            </select>
          </div>
        </div>

        <div className="UpdateEmployee-form-row">
          <div className="UpdateEmployee-form-group">
            <label>Employee ID *</label>
            <input
              type="text"
              name="Employee_ID"
              value={formData.Employee_ID}
              onChange={handleChange}
              required
              disabled={true}
              className="disabled-input"
              placeholder="Employee ID"
            />
            <small className="UpdateEmployee-hint">Employee ID cannot be changed</small>
          </div>

          <div className="UpdateEmployee-form-group">
            <label>Age *</label>
            <input
              type="number"
              name="age"
              value={formData.age}
              onChange={handleChange}
              min={18}
              max={70}
              required
              disabled={updating}
              placeholder="Enter age"
            />
          </div>
        </div>

        <div className="UpdateEmployee-form-group full-width">
          <label>Address *</label>
          <textarea
            name="address"
            value={formData.address}
            onChange={handleChange}
            required
            disabled={updating}
            rows="3"
            placeholder="Enter full address"
          />
        </div>

        <div className="UpdateEmployee-form-group full-width">
          <label>Employee Photo</label>
          <div className="UpdateEmployee-image-section">
            {currentImage && (
              <div className="UpdateEmployee-image-preview">
                <img src={currentImage} alt="Current employee" 
                     onError={(e) => {
                       e.target.style.display = 'none';
                       e.target.nextSibling.style.display = 'block';
                     }} />
                <div className="image-placeholder" style={{display: 'none'}}>
                  {formData.firstName.charAt(0)}{formData.lastName.charAt(0)}
                </div>
                <span>Current Photo</span>
              </div>
            )}
            
            {imagePreview && imagePreview !== currentImage && (
              <div className="UpdateEmployee-image-preview">
                <img src={imagePreview} alt="New preview" />
                <span>New Photo</span>
                <button 
                  type="button" 
                  className="remove-image-btn"
                  onClick={removeImage}
                >
                  Remove
                </button>
              </div>
            )}
            
            <div className="UpdateEmployee-file-upload">
              <input
                type="file"
                name="Add_Image"
                onChange={handleChange}
                accept="image/*"
                disabled={updating}
              />
              <small>Select new image to replace current one (Max: 5MB, JPG/PNG)</small>
            </div>
          </div>
        </div>

        <div className="UpdateEmployee-form-actions">
          <button 
            type="button" 
            className="UpdateEmployee-cancel-btn"
            onClick={handleCancel}
            disabled={updating}
          >
            Cancel
          </button>
          <button 
            type="submit" 
            className="UpdateEmployee-btn"
            disabled={updating}
          >
            {updating ? (
              <>
                <div className="button-spinner"></div>
                Updating...
              </>
            ) : (
              "Update Employee"
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default UpdateEmployee;