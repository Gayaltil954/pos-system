import React, { useState, useRef, useEffect } from "react";
import "./SupplierChatbot.css";

function SupplierChatbot({ suppliers }) {
  const [messages, setMessages] = useState([
    { sender: "bot", text: "Hello! Ask me about suppliers." },
  ]);
  const [input, setInput] = useState("");
  const [open, setOpen] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages]);

  // Helper: Map question keywords to supplier fields
  const fieldMap = {
    status: ["status", "state", "condition"],
    balance: ["balance", "account", "money"],
    products: ["product", "items", "supplied", "goods"],
    contactPerson: ["contact", "person", "representative"],
    phoneNumber: ["phone", "call", "number"],
    email: ["email", "mail"],
    address: ["address", "location", "place"],
    paymentTerms: ["payment", "terms"],
    notes: ["note", "remarks", "info"],
  };

  // Helper: Detect which fields are being asked about
  const detectFields = (query) => {
    const detected = [];
    for (const field in fieldMap) {
      if (fieldMap[field].some((kw) => query.includes(kw))) {
        detected.push(field);
      }
    }
    return detected;
  };

  const processQuery = (query, suppliers) => {
    query = query.toLowerCase();

    // 1️⃣ Check balance filters
    const balanceMatch = query.match(/balance\s*(>|<|>=|<=)?\s*(\d+)/);
    if (balanceMatch) {
      const operator = balanceMatch[1] || ">";
      const amount = parseFloat(balanceMatch[2]);
      const filtered = suppliers.filter((s) => {
        if (operator === ">") return s.accountBalance > amount;
        if (operator === "<") return s.accountBalance < amount;
        if (operator === ">=") return s.accountBalance >= amount;
        if (operator === "<=") return s.accountBalance <= amount;
        return false;
      });
      return filtered.length
        ? `Suppliers with balance ${operator} $${amount}: ${filtered
            .map((s) => s.supplierName)
            .join(", ")}`
        : `No suppliers found with balance ${operator} $${amount}`;
    }

    // 2️⃣ Status-based queries
    if (query.includes("active suppliers")) {
      const active = suppliers.filter((s) => s.status === "Active");
      return active.length
        ? `Active suppliers: ${active.map((s) => s.supplierName).join(", ")}`
        : "No active suppliers found.";
    }
    if (query.includes("inactive suppliers")) {
      const inactive = suppliers.filter((s) => s.status === "Inactive");
      return inactive.length
        ? `Inactive suppliers: ${inactive.map((s) => s.supplierName).join(", ")}`
        : "No inactive suppliers found.";
    }

    // 3️⃣ Match supplier by name (fuzzy match)
    const supplierMatch = suppliers.find((s) =>
      query.includes(s.supplierName.toLowerCase())
    );
    if (!supplierMatch) return "Sorry, I couldn't find that supplier.";

    // 4️⃣ Detect fields requested
    const fields = detectFields(query);
    if (fields.length === 0) {
      // No specific field detected, show summary
      return `Supplier: ${supplierMatch.supplierName}
Status: ${supplierMatch.status}
Balance: $${supplierMatch.accountBalance.toFixed(2)}
Payment Terms: ${supplierMatch.paymentTerms}`;
    }

    // 5️⃣ Build response dynamically
    const responses = fields.map((field) => {
      switch (field) {
        case "status":
          return `${supplierMatch.supplierName} is ${supplierMatch.status}`;
        case "balance":
          return `${supplierMatch.supplierName} has a balance of $${supplierMatch.accountBalance.toFixed(2)}`;
        case "products":
          const products = supplierMatch.productsSupplied
            .map((p) => `${p.productName} (${p.quantitySupplied})`)
            .join(", ");
          return products
            ? `Products supplied by ${supplierMatch.supplierName}: ${products}`
            : `${supplierMatch.supplierName} has not supplied any products yet.`;
        case "contactPerson":
          return `Contact person: ${supplierMatch.contactPerson || "N/A"}`;
        case "phoneNumber":
          return `Phone: ${supplierMatch.phoneNumber}`;
        case "email":
          return `Email: ${supplierMatch.email}`;
        case "address":
          return `Address: ${supplierMatch.address || "N/A"}`;
        case "paymentTerms":
          return `Payment terms: ${supplierMatch.paymentTerms}`;
        case "notes":
          return `Notes: ${supplierMatch.notes || "None"}`;
        default:
          return "";
      }
    });

    return responses.join("\n");
  };

  const handleSend = () => {
    if (!input.trim()) return;

    const userMessage = { sender: "user", text: input };
    setMessages((prev) => [...prev, userMessage]);

    const botReply = processQuery(input, suppliers);
    const botMessage = { sender: "bot", text: botReply };
    setMessages((prev) => [...prev, botMessage]);

    setInput("");
  };

  return (
    <>
      {/* Floating Chat Button */}
      <button
        className={`chatToggleButton ${open ? "open" : ""}`}
        onClick={() => setOpen((prev) => !prev)}
      >
        💬
      </button>

      {/* Chat Window */}
      <div className={`chatWindowContainer ${open ? "show" : ""}`}>
        <div className="chatWindow">
          <div className="chatHeader">
            <h4>Supplier Chatbot</h4>
            <button onClick={() => setOpen(false)}>✖</button>
          </div>

          <div className="chatMessages">
            {messages.map((m, i) => (
              <div
                key={i}
                className={`chatMessage ${m.sender === "bot" ? "bot" : "user"}`}
              >
                {m.text.split("\n").map((line, idx) => (
                  <div key={idx}>{line}</div>
                ))}
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>

          <div className="chatInput">
            <input
              type="text"
              placeholder="Ask about a supplier..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSend()}
            />
            <button onClick={handleSend}>Send</button>
          </div>
        </div>
      </div>
    </>
  );
}

export default SupplierChatbot;