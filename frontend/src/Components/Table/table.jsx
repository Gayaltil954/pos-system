// frontend/src/Components/Table/table.jsx
import React, { useState, useEffect } from "react";
import axios from "axios";
import "./table.css";

const TableManagement = () => {
  const [tables, setTables] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedTable, setSelectedTable] = useState(null);
  
  // Form states
  const [tableNumber, setTableNumber] = useState("");
  const [capacity, setCapacity] = useState(2);
  const [status, setStatus] = useState("available");

  // Fetch all tables
  const fetchTables = async () => {
    try {
      setLoading(true);
      const response = await axios.get("http://localhost:5000/tables");
      setTables(response.data);
      setError(null);
    } catch (err) {
      console.error("Error fetching tables:", err);
      setError("Failed to fetch tables. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTables();
  }, []);

  // Create new table
  const handleCreateTable = async (e) => {
    e.preventDefault();
    
    if (!tableNumber || tableNumber <= 0) {
      alert("Please enter a valid table number");
      return;
    }

    try {
      await axios.post("http://localhost:5000/tables", {
        tableNumber: parseInt(tableNumber),
        capacity: parseInt(capacity),
      });
      
      alert("Table created successfully!");
      setShowCreateModal(false);
      resetForm();
      fetchTables();
    } catch (err) {
      console.error("Error creating table:", err);
      alert(err.response?.data?.message || "Failed to create table");
    }
  };

  // Update table status
  const handleUpdateTable = async (e) => {
    e.preventDefault();
    
    if (!selectedTable) return;

    try {
      await axios.put(`http://localhost:5000/tables/${selectedTable._id}`, {
        status,
        currentOrderId: selectedTable.currentOrderId,
      });
      
      alert("Table updated successfully!");
      setShowEditModal(false);
      setSelectedTable(null);
      fetchTables();
    } catch (err) {
      console.error("Error updating table:", err);
      alert(err.response?.data?.message || "Failed to update table");
    }
  };

  // Delete table
  const handleDeleteTable = async (tableId, tableNum) => {
    const confirmDelete = window.confirm(
      `Are you sure you want to delete Table ${tableNum}?`
    );
    
    if (!confirmDelete) return;

    try {
      await axios.delete(`http://localhost:5000/tables/${tableId}`);
      alert("Table deleted successfully!");
      fetchTables();
    } catch (err) {
      console.error("Error deleting table:", err);
      alert(err.response?.data?.message || "Failed to delete table");
    }
  };

  // Open edit modal
  const openEditModal = (table) => {
    setSelectedTable(table);
    setStatus(table.status);
    setShowEditModal(true);
  };

  // Reset form
  const resetForm = () => {
    setTableNumber("");
    setCapacity(2);
    setStatus("available");
    setSelectedTable(null);
  };

  // Close modals
  const closeModals = () => {
    setShowCreateModal(false);
    setShowEditModal(false);
    resetForm();
  };

  // Get status badge class
  const getStatusClass = (status) => {
    switch (status) {
      case "available":
        return "status-available";
      case "occupied":
        return "status-occupied";
      case "reserved":
        return "status-reserved";
      default:
        return "";
    }
  };

  // Filter tables by status
  const availableTables = tables.filter((t) => t.status === "available");
  const occupiedTables = tables.filter((t) => t.status === "occupied");
  const reservedTables = tables.filter((t) => t.status === "reserved");

  if (loading) {
    return (
      <div className="table-management">
        <div className="loading-spinner">Loading tables...</div>
      </div>
    );
  }

  return (
    <div className="table-management">
      <div className="table-header">
        <h1>🍽️ Table Management</h1>
        <button
          className="btn-create"
          onClick={() => setShowCreateModal(true)}
        >
          + Add New Table
        </button>
      </div>

      {error && <div className="error-message">{error}</div>}

      {/* Statistics */}
      <div className="table-stats">
        <div className="stat-card stat-total">
          <h3>Total Tables</h3>
          <p className="stat-number">{tables.length}</p>
        </div>
        <div className="stat-card stat-available">
          <h3>Available</h3>
          <p className="stat-number">{availableTables.length}</p>
        </div>
        <div className="stat-card stat-occupied">
          <h3>Occupied</h3>
          <p className="stat-number">{occupiedTables.length}</p>
        </div>
        <div className="stat-card stat-reserved">
          <h3>Reserved</h3>
          <p className="stat-number">{reservedTables.length}</p>
        </div>
      </div>

      {/* Tables Grid */}
      <div className="tables-grid">
        {tables.length === 0 ? (
          <div className="no-tables">
            <p>No tables found. Create your first table!</p>
          </div>
        ) : (
          tables.map((table) => (
            <div key={table._id} className={`table-card ${getStatusClass(table.status)}`}>
              <div className="table-card-header">
                <h3>Table {table.tableNumber}</h3>
                <span className={`status-badge ${getStatusClass(table.status)}`}>
                  {table.status}
                </span>
              </div>
              
              <div className="table-card-body">
                <div className="table-info">
                  <span className="info-label">👥 Capacity:</span>
                  <span className="info-value">{table.capacity} persons</span>
                </div>
                
                {table.currentOrderId && (
                  <div className="table-info">
                    <span className="info-label">🧾 Order ID:</span>
                    <span className="info-value">{table.currentOrderId}</span>
                  </div>
                )}
                
                <div className="table-info">
                  <span className="info-label">📅 Created:</span>
                  <span className="info-value">
                    {new Date(table.createdAt).toLocaleDateString()}
                  </span>
                </div>
              </div>

              <div className="table-card-actions">
                <button
                  className="btn-edit"
                  onClick={() => openEditModal(table)}
                >
                  Edit Status
                </button>
                <button
                  className="btn-delete"
                  onClick={() => handleDeleteTable(table._id, table.tableNumber)}
                >
                  Delete
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Create Table Modal */}
      {showCreateModal && (
        <div className="modal-overlay" onClick={closeModals}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Create New Table</h2>
              <button className="modal-close" onClick={closeModals}>
                ×
              </button>
            </div>
            
            <form onSubmit={handleCreateTable}>
              <div className="form-group">
                <label htmlFor="tableNumber">Table Number *</label>
                <input
                  id="tableNumber"
                  type="number"
                  min="1"
                  value={tableNumber}
                  onChange={(e) => setTableNumber(e.target.value)}
                  placeholder="Enter table number"
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="capacity">Capacity *</label>
                <input
                  id="capacity"
                  type="number"
                  min="1"
                  max="20"
                  value={capacity}
                  onChange={(e) => setCapacity(e.target.value)}
                  placeholder="Number of persons"
                  required
                />
              </div>

              <div className="modal-actions">
                <button type="button" className="btn-cancel" onClick={closeModals}>
                  Cancel
                </button>
                <button type="submit" className="btn-submit">
                  Create Table
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Table Modal */}
      {showEditModal && selectedTable && (
        <div className="modal-overlay" onClick={closeModals}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Edit Table {selectedTable.tableNumber}</h2>
              <button className="modal-close" onClick={closeModals}>
                ×
              </button>
            </div>
            
            <form onSubmit={handleUpdateTable}>
              <div className="form-group">
                <label>Table Number</label>
                <input
                  type="number"
                  value={selectedTable.tableNumber}
                  disabled
                  className="input-disabled"
                />
              </div>

              <div className="form-group">
                <label>Capacity</label>
                <input
                  type="number"
                  value={selectedTable.capacity}
                  disabled
                  className="input-disabled"
                />
              </div>

              <div className="form-group">
                <label htmlFor="status">Status *</label>
                <select
                  id="status"
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  required
                >
                  <option value="available">Available</option>
                  <option value="occupied">Occupied</option>
                  <option value="reserved">Reserved</option>
                </select>
              </div>

              <div className="modal-actions">
                <button type="button" className="btn-cancel" onClick={closeModals}>
                  Cancel
                </button>
                <button type="submit" className="btn-submit">
                  Update Status
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default TableManagement;
