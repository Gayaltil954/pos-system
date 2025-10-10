import React, { useState, useEffect } from "react";
import axios from "axios";
import "./cusPage.css";
import "./cusPopUp.css";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { useNavigate } from "react-router-dom";

const API_URL = "http://localhost:5000/customers";
const API_URL_ADD = "http://localhost:5000/customers/addCustomer";

const CusPopUp = ({ customer, customers, onAddCustomer, onUpdateCustomer, onClose }) => {
  const [phone, setPhone] = useState(customer ? customer.Cphone : "");
  const [formData, setFormData] = useState({
    Cname: "",
    Cemail: "",
    confirmEmail: "",
    Cphone: "",
    loyaltyPoints: 0,
  });
  const [existingCustomer, setExistingCustomer] = useState(null);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (customer) {
      setExistingCustomer(customer);
      setFormData({ ...customer, confirmEmail: customer.Cemail });
      setPhone(customer.Cphone);
      setErrors({});
    }
  }, [customer]);

  const handleSearch = () => {
    const found = customers.find((c) => c.Cphone === phone);
    if (found) {
      setExistingCustomer(found);
      setFormData({ ...found, confirmEmail: found.Cemail });
      setErrors({});
    } else {
      setExistingCustomer(null);
      setFormData({
        Cname: "",
        Cemail: "",
        confirmEmail: "",
        Cphone: phone,
        loyaltyPoints: 0,
      });
      setErrors({ general: "No customer found. You can add a new one." });
    }
  };

  const validateForm = () => {
    let newErrors = {};
    const phoneRegex = /^0\d{9}$/;
    const emailRegex = /^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/i;
    const nameRegex = /^[A-Za-z\s]{3,}$/;

    if (!nameRegex.test(formData.Cname)) {
      newErrors.Cname = "Name must be at least 3 letters and contain only letters/spaces.";
    }

    if (!emailRegex.test(formData.Cemail)) {
      newErrors.Cemail = "Please enter a valid email address.";
    } else {
      const duplicateEmail = customers.find(
        (c) =>
          c.Cemail.toLowerCase() === formData.Cemail.toLowerCase() &&
          c._id !== formData._id
      );
      if (duplicateEmail) {
        newErrors.Cemail = "This email is already registered with another customer.";
      }
    }

    if (formData.Cemail !== formData.confirmEmail) {
      newErrors.confirmEmail = "Emails do not match.";
    }

    if (!phoneRegex.test(formData.Cphone)) {
      newErrors.Cphone = "Phone must be 10 digits and start with 0.";
    } else {
      const duplicatePhone = customers.find(
        (c) => c.Cphone === formData.Cphone && c._id !== formData._id
      );
      if (duplicatePhone) {
        newErrors.Cphone = "This phone number is already registered with another customer.";
      }
    }

    if (isNaN(formData.loyaltyPoints) || formData.loyaltyPoints < 0) {
      newErrors.loyaltyPoints = "Loyalty points must be a positive number.";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    if (name === "Cphone") {
      const onlyNums = value.replace(/\D/g, "");
      if (onlyNums.length <= 10) {
        setFormData((prev) => ({ ...prev, [name]: onlyNums }));
      }
    } else if (name === "loyaltyPoints") {
      if (value === "" || /^[0-9\b]+$/.test(value)) {
        setFormData((prev) => ({ ...prev, [name]: value }));
      }
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleSave = async () => {
    if (!validateForm()) return;

    try {
      if (existingCustomer) {
        await axios.put(`${API_URL}/${formData._id}`, formData);
        onUpdateCustomer(formData);
      } else {
        const res = await axios.post(API_URL_ADD, formData);
        onAddCustomer(res.data);
      }
      onClose();
    } catch (err) {
      console.error(err);
      setErrors({ general: "Failed to save customer to server." });
    }
  };

  return (
    <div className="popup-overlay">
      <div className="popup-content">
        <h2>Customer Search</h2>
        {errors.general && <p className="error">{errors.general}</p>}

        <div className="search-row">
          <input
            type="text"
            placeholder="Enter phone number..."
            value={phone}
            onChange={(e) => {
              const onlyNums = e.target.value.replace(/\D/g, "");
              setPhone(onlyNums);
            }}
            maxLength={10}
            inputMode="numeric"
          />
          <button onClick={handleSearch}>Search</button>
        </div>

        {(existingCustomer || phone) && (
          <div className="form-section">
            <input
              type="text"
              name="Cname"
              placeholder="Name"
              value={formData.Cname}
              onChange={handleChange}
              required
            />
            {errors.Cname && <span className="error">{errors.Cname}</span>}

            <input
              type="email"
              name="Cemail"
              placeholder="Email"
              value={formData.Cemail}
              onChange={handleChange}
              required
            />
            {errors.Cemail && <span className="error">{errors.Cemail}</span>}

            <input
              type="email"
              name="confirmEmail"
              placeholder="Confirm Email"
              value={formData.confirmEmail}
              onChange={handleChange}
              required
            />
            {errors.confirmEmail && <span className="error">{errors.confirmEmail}</span>}

            <input
              type="text"
              name="Cphone"
              placeholder="Phone (10 digits, starts with 0)"
              value={formData.Cphone}
              onChange={handleChange}
              required
              maxLength={10}
              inputMode="numeric"
            />
            {errors.Cphone && <span className="error">{errors.Cphone}</span>}

            <input
              type="number"
              name="loyaltyPoints"
              placeholder="Loyalty Points"
              value={formData.loyaltyPoints}
              onChange={handleChange}
              min={0}
              step={1}
              required
            />
            {errors.loyaltyPoints && <span className="error">{errors.loyaltyPoints}</span>}

            <div className="popup-buttons">
              <button onClick={handleSave}>
                {existingCustomer ? "Update" : "Add"}
              </button>
              <button onClick={onClose} className="cancel-btn">
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

const CusPage = () => {
  const [customers, setCustomers] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [error, setError] = useState("");
  const [showPopup, setShowPopup] = useState(true);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const navigate = useNavigate();

  const demoCustomers = [
    { _id: "1", Cname: "John Doe", Cemail: "john@example.com", Cphone: "0771234567", loyaltyPoints: 150 },
    { _id: "2", Cname: "Jane Smith", Cemail: "jane@example.com", Cphone: "0779876543", loyaltyPoints: 200 },
    { _id: "3", Cname: "Bob Johnson", Cemail: "bob@example.com", Cphone: "0771122334", loyaltyPoints: 50 },
  ];

  useEffect(() => {
    fetchCustomers();
  }, []);

  const fetchCustomers = async () => {
    try {
      const res = await axios.get(`${API_URL}?limit=10`);
      setCustomers(res.data.length ? res.data : demoCustomers.slice(0, 10));
    } catch (err) {
      console.error(err);
      setCustomers(demoCustomers.slice(0, 10));
      setError("Failed to fetch customers. Showing demo data.");
    }
  };

  const filteredCustomers = customers.filter(
    (c) =>
      c.Cname.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.Cemail.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.Cphone.includes(searchTerm)
  );

  const handleEdit = (customer) => {
    setSelectedCustomer(customer);
    setShowPopup(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this customer?")) return;

    try {
      await axios.delete(`${API_URL}/${id}`);
      setCustomers(customers.filter((c) => c._id !== id));
    } catch (err) {
      console.error(err);
      setError("Failed to delete customer.");
    }
  };

  const downloadPDF = () => {
    const doc = new jsPDF();
    doc.setFontSize(18);
    doc.text("Customer List", 14, 20);

    const tableColumn = ["Name", "Email", "Phone", "Loyalty Points"];
    const tableRows = [];

    filteredCustomers.forEach((c) => {
      const customerData = [c.Cname, c.Cemail, c.Cphone, c.loyaltyPoints];
      tableRows.push(customerData);
    });

    autoTable(doc, {
      head: [tableColumn],
      body: tableRows,
      startY: 30,
    });

    doc.save("customers.pdf");
  };

  return (
    <div className="cus-container">
      <h1>Customer Management</h1>
      {error && <p className="error">{error}</p>}

      <button
        onClick={() => {
          setSelectedCustomer(null);
          setShowPopup(true);
        }}
        className="search-row button"
      >
        Search/Add Customer
      </button>

      {showPopup && (
        <CusPopUp
          customer={selectedCustomer}
          customers={customers}
          onAddCustomer={(data) => {
            setCustomers([...customers, { ...data, _id: Date.now().toString() }]);
          }}
          onUpdateCustomer={(data) => {
            setCustomers(customers.map((c) => (c._id === data._id ? data : c)));
          }}
          onClose={() => {
            setShowPopup(false);
            setSelectedCustomer(null);
          }}
        />
      )}

      <div className="cus-search">
        <input
          type="text"
          placeholder="Search by name, email or phone..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      <div className="cus-list-table">
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Phone</th>
              <th>Loyalty Points</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredCustomers.map((c) => (
              <tr key={c._id}>
                <td>{c.Cname}</td>
                <td>{c.Cemail}</td>
                <td>{c.Cphone}</td>
                <td>{c.loyaltyPoints}</td>
                <td>
                  <button className="edit-btn" onClick={() => handleEdit(c)}>Edit</button>
                  <button className="delete-btn" onClick={() => handleDelete(c._id)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <button onClick={downloadPDF} className="download-btn">
          Download PDF
        </button>
      </div>

      {/* ✅ Fixed bottom buttons */}
      <div className="cus-bottom-buttons">
        <button onClick={() => navigate(-1)} className="cus-back-btn">
          ⬅ Back
        </button>
        <button onClick={() => navigate("/dashboard")} className="cus-dashboard-btn">
          📊 Dashboard
        </button>
      </div>
    </div>
  );
};

export default CusPage;
