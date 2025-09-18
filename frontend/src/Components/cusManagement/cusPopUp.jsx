// // 

// import React, { useState, useEffect } from "react";
// import axios from "axios";
// import "./cusPage.css";
// import "./cusPopUp.css"; // Popup styling

// const API_URL = "http://localhost:5000/customers";

// // Popup Component
// const CusPopUp = ({ customers, onAddCustomer, onUpdateCustomer, onClose }) => {
//   const [phone, setPhone] = useState("");
//   const [formData, setFormData] = useState({
//     Cname: "",
//     Cemail: "",
//     Cphone: "",
//     loyaltyPoints: 0,
//   });
//   const [existingCustomer, setExistingCustomer] = useState(null);
//   const [error, setError] = useState("");

//   const handleSearch = () => {
//     const found = customers.find((c) => c.Cphone === phone);
//     if (found) {
//       setExistingCustomer(found);
//       setFormData(found);
//       setError("");
//     } else {
//       setExistingCustomer(null);
//       setFormData({
//         Cname: "",
//         Cemail: "",
//         Cphone: phone,
//         loyaltyPoints: 0,
//       });
//       setError("No customer found. You can add a new one.");
//     }
//   };

//   const handleChange = (e) => {
//     const { name, value } = e.target;
//     setFormData((prev) => ({ ...prev, [name]: value }));
//   };

//   const handleSave = () => {
//     if (!formData.Cphone || !formData.Cname || !formData.Cemail) {
//       setError("Please fill in all required fields.");
//       return;
//     }

//     if (existingCustomer) {
//       onUpdateCustomer(formData);
//     } else {
//       onAddCustomer(formData);
//     }
//     onClose();
//   };

//   return (
//     <div className="popup-overlay">
//       <div className="popup-content">
//         <button className="close-btn" onClick={onClose}>X</button>
//         <h2>Customer Search</h2>
//         {error && <p className="error">{error}</p>}

//         {/* Search by phone */}
//         <div className="search-row">
//           <input
//             type="text"
//             placeholder="Enter phone number..."
//             value={phone}
//             onChange={(e) => setPhone(e.target.value)}
//           />
//           <button onClick={handleSearch}>Search</button>
//         </div>

//         {/* Form for new/existing customer */}
//         {(existingCustomer || phone) && (
//           <div className="form-section">
//             <input
//               type="text"
//               name="Cname"
//               placeholder="Name"
//               value={formData.Cname}
//               onChange={handleChange}
//             />
//             <input
//               type="email"
//               name="Cemail"
//               placeholder="Email"
//               value={formData.Cemail}
//               onChange={handleChange}
//             />
//             <input
//               type="number"
//               name="loyaltyPoints"
//               placeholder="Loyalty Points"
//               value={formData.loyaltyPoints}
//               onChange={handleChange}
//             />

//             <div className="popup-buttons">
//               <button onClick={handleSave}>
//                 {existingCustomer ? "Update" : "Add"}
//               </button>
//               <button onClick={onClose} className="cancel-btn">
//                 Cancel
//               </button>
//             </div>
//           </div>
//         )}
//       </div>
//     </div>
//   );
// };

// // Main Page
// const CusPage = () => {
//   const [customers, setCustomers] = useState([]);
//   const [searchTerm, setSearchTerm] = useState("");
//   const [error, setError] = useState("");
//   const [showPopup, setShowPopup] = useState(true); // Popup open on page load

//   const demoCustomers = [
//     { _id: "1", Cname: "John Doe", Cemail: "john@example.com", Cphone: "0771234567", loyaltyPoints: 150 },
//     { _id: "2", Cname: "Jane Smith", Cemail: "jane@example.com", Cphone: "0779876543", loyaltyPoints: 200 },
//     { _id: "3", Cname: "Bob Johnson", Cemail: "bob@example.com", Cphone: "0771122334", loyaltyPoints: 50 },
//   ];

//   useEffect(() => {
//     fetchCustomers();
//   }, []);

//   const fetchCustomers = async () => {
//     try {
//       const res = await axios.get(API_URL);
//       if (res.data.length === 0) setCustomers(demoCustomers);
//       else setCustomers(res.data);
//     } catch (err) {
//       console.error(err);
//       setCustomers(demoCustomers);
//       setError("Failed to fetch customers. Showing demo data.");
//     }
//   };

//   const filteredCustomers = customers.filter(
//     (c) =>
//       c.Cname.toLowerCase().includes(searchTerm.toLowerCase()) ||
//       c.Cemail.toLowerCase().includes(searchTerm.toLowerCase()) ||
//       c.Cphone.includes(searchTerm)
//   );

//   return (
//     <div className="cus-container">
//       <h1>Customer Management</h1>
//       {error && <p className="error">{error}</p>}

//       {showPopup && (
//         <CusPopUp
//           customers={customers}
//           onAddCustomer={(data) => {
//             setCustomers([...customers, { ...data, _id: Date.now().toString() }]);
//           }}
//           onUpdateCustomer={(data) => {
//             setCustomers(customers.map((c) => (c._id === data._id ? data : c)));
//           }}
//           onClose={() => setShowPopup(false)}
//         />
//       )}

//       <div className="cus-search">
//         <input
//           type="text"
//           placeholder="Search by name, email or phone..."
//           value={searchTerm}
//           onChange={(e) => setSearchTerm(e.target.value)}
//         />
//       </div>

//       <div className="cus-list-table">
//         <table>
//           <thead>
//             <tr>
//               <th>Name</th>
//               <th>Email</th>
//               <th>Phone</th>
//               <th>Loyalty Points</th>
//             </tr>
//           </thead>
//           <tbody>
//             {filteredCustomers.map((c) => (
//               <tr key={c._id}>
//                 <td>{c.Cname}</td>
//                 <td>{c.Cemail}</td>
//                 <td>{c.Cphone}</td>
//                 <td>{c.loyaltyPoints}</td>
//               </tr>
//             ))}
//           </tbody>
//         </table>
//       </div>
//     </div>
//   );
// };

// export default CusPage;

import React, { useState, useEffect } from "react";
import axios from "axios";
import "./cusPage.css";
import "./cusPopUp.css";

const API_URL = "http://localhost:5000/customers";
const ADD_CUSTOMER_URL = "http://localhost:5000/customers/addCustomer";

// Popup Component
const CusPopUp = ({ customers, onAddCustomer, onUpdateCustomer, onClose }) => {
  const [phone, setPhone] = useState("");
  const [formData, setFormData] = useState({
    Cname: "",
    Cemail: "",
    Cphone: "",
    loyaltyPoints: 0,
  });
  const [existingCustomer, setExistingCustomer] = useState(null);
  const [error, setError] = useState("");

  const handleSearch = () => {
    const found = customers.find((c) => c.Cphone === phone);
    if (found) {
      setExistingCustomer(found);
      setFormData(found);
      setError("");
    } else {
      setExistingCustomer(null);
      setFormData({
        Cname: "",
        Cemail: "",
        Cphone: phone,
        loyaltyPoints: 0,
      });
      setError("No customer found. You can add a new one.");
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const validateForm = () => {
    const { Cname, Cemail, Cphone, loyaltyPoints } = formData;
    if (!Cname.trim()) return "Name is required";
    if (!Cemail.trim()) return "Email is required";
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(Cemail)) return "Invalid email format";
    if (!Cphone.trim()) return "Phone is required";
    const phoneRegex = /^[0-9]{10}$/;
    if (!phoneRegex.test(Cphone)) return "Phone must be 10 digits";
    if (isNaN(loyaltyPoints) || loyaltyPoints < 0) return "Loyalty points must be ≥ 0";
    return null;
  };

  // const handleSave = async () => {
  //   const validationError = validateForm();
  //   if (validationError) return setError(validationError);

  //   try {
  //     if (existingCustomer) {
  //       await axios.put(`${API_URL}/${formData._id}`, formData);
  //       onUpdateCustomer(formData);
  //     } else {
  //       console.log(formData);
  //       // const res = await axios.post(ADD_CUSTOMER_URL, formData);
  //       // console.log(res.data);
        
  //       // onAddCustomer(res.data);
  //     }
  //     onClose();
  //   } catch (err) {
  //     console.error(err);
  //     setError("Failed to save customer to server.");
  //   }
  // };
const handleSave = async () => {
  const validationError = validateForm();
  if (validationError) return setError(validationError);

  try {
    if (existingCustomer) {
      await axios.put(`${API_URL}/${formData._id}`, formData);
      onUpdateCustomer(formData);
    } else {
    const res = await axios.post(
      ADD_CUSTOMER_URL,
      formData,
      { headers: { "Content-Type": "application/json" } }
      );

      // const res = await axios.post(ADD_CUSTOMER_URL, formData);
      onAddCustomer(res.data); // add new customer to list
    }
    onClose();
  } catch (err) {
   
    console.error("Full error:", err);
  console.error("Response:", err.response?.data);
  setError(err.response?.data?.message || "Failed to save customer to server.");
}
  
};
  return (
    <div className="popup-overlay">
      <div className="popup-content">
        <button className="close-btn" onClick={onClose}>X</button>
        <h2>Customer Search</h2>
        {error && <p className="error">{error}</p>}

        <div className="search-row">
          <input
            type="text"
            placeholder="Enter phone number..."
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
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
            />
            <input
              type="email"
              name="Cemail"
              placeholder="Email"
              value={formData.Cemail}
              onChange={handleChange}
            />
            <input
              type="number"
              name="loyaltyPoints"
              placeholder="Loyalty Points"
              value={formData.loyaltyPoints}
              onChange={handleChange}
            />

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

// Main Page
const CusPage = () => {
  const [customers, setCustomers] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [error, setError] = useState("");
  const [showPopup, setShowPopup] = useState(true);

  useEffect(() => {
    fetchCustomers();
  }, []);

  const fetchCustomers = async () => {
    try {
      const res = await axios.get(`${API_URL}?limit=10`);
      setCustomers(res.data);
    } catch (err) {
      console.error(err);
      setError("Failed to fetch customers.");
    }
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

  const handleEdit = (customer) => {
    setShowPopup(true);
  };

  const filteredCustomers = customers.filter(
    (c) =>
      c.Cname.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.Cemail.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.Cphone.includes(searchTerm)
  );

  return (
    <div className="cus-container">
      <h1>Customer Management</h1>
      {error && <p className="error">{error}</p>}

      {showPopup && (
        <CusPopUp
          customers={customers}
          onAddCustomer={(data) => setCustomers([...customers, data])}
          onUpdateCustomer={(data) =>
            setCustomers(customers.map((c) => (c._id === data._id ? data : c)))
          }
          onClose={() => setShowPopup(false)}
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
      </div>
    </div>
  );
};

export default CusPage;
