import React, { useState, useRef, useEffect } from "react";
import "./SupplierChatbot.css";

function SupplierChatbot({ suppliers }) {
  const [messages, setMessages] = useState([
    { 
      sender: "bot", 
      text: "👋 Hello! I'm your Supplier Assistant. I can help you with:\n\n• Find suppliers by name, status, or product\n• Check balances and payment terms\n• Get contact information\n• Analyze supplier statistics\n• Answer questions about supply data\n\nJust ask me anything!" 
    },
  ]);
  const [input, setInput] = useState("");
  const [open, setOpen] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages]);

  // Enhanced AI-like query processor with natural language understanding
  const processQuery = (query, suppliers) => {
    const q = query.toLowerCase().trim();

    // Check if we have suppliers data
    if (!suppliers || suppliers.length === 0) {
      return "⚠️ No supplier data available. Please add suppliers first.";
    }

    // ============ CONVERSATIONAL GREETINGS ============
    
    if (q.match(/^(hi|hello|hey|good morning|good afternoon|good evening|greetings|yo|sup|what's up)$/i)) {
      return `👋 Hello! I'm here to help with supplier information.\n\nYou can ask me things like:\n• "Do we have any coffee suppliers?"\n• "Which supplier owes the most?"\n• "How can I contact ABC Suppliers?"\n• "Show me inactive suppliers"\n\nWhat would you like to know?`;
    }

    // Thank you responses
    if (q.match(/^(thank|thanks|thank you|thx|ty|appreciate)$/i)) {
      return "😊 You're welcome! Let me know if you need anything else about suppliers!";
    }

    // Goodbye responses
    if (q.match(/^(bye|goodbye|see you|later|exit|quit)$/i)) {
      return "👋 Goodbye! Feel free to come back anytime you need supplier information!";
    }

    // ============ CONVERSATIONAL QUERIES ============
    
    // "Do we have..." questions
    if (q.match(/do we have|do you have|is there|are there/i)) {
      
      // Do we have any suppliers?
      if (q.match(/any.*supplier|supplier.*at all/i)) {
        return `Yes! We currently have **${suppliers.length} suppliers** in our system.\n\n${suppliers.filter(s => s.status === "Active").length} are active and ${suppliers.filter(s => s.status === "Inactive").length} are inactive.\n\nWould you like to see the list?`;
      }

      // Do we have [product] supplier?
      const productWords = q.split(' ').filter(w => 
        w.length > 3 && !['have', 'supplier', 'suppliers', 'there', 'that', 'supplies', 'supply'].includes(w)
      );
      
      if (productWords.length > 0) {
        const matchingSuppliers = suppliers.filter(s => 
          s.productsSupplied?.some(p => 
            productWords.some(kw => p.productName.toLowerCase().includes(kw))
          )
        );
        
        if (matchingSuppliers.length > 0) {
          const list = matchingSuppliers.map(s => 
            `• **${s.supplierName}** (${s.status})\n  📞 ${s.phoneNumber}`
          ).join('\n\n');
          return `Yes! We have **${matchingSuppliers.length} supplier(s)** for "${productWords.join(' ')}":\n\n${list}\n\nWould you like more details about any of them?`;
        } else {
          return `No, I couldn't find any suppliers for "${productWords.join(' ')}".\n\nWould you like to see all available products we have suppliers for?`;
        }
      }
    }

    // "Can I/you..." questions
    if (q.match(/can (i|you|we)|could (i|you|we)/i)) {
      if (q.match(/contact|call|reach|get in touch/i)) {
        const supplierMatch = findSupplierByName(q, suppliers);
        if (supplierMatch) {
          return `📞 **Contact ${supplierMatch.supplierName}:**\n\n` +
            `**Person:** ${supplierMatch.contactPerson || 'N/A'}\n` +
            `**Phone:** ${supplierMatch.phoneNumber}\n` +
            `**Email:** ${supplierMatch.email || 'N/A'}\n\n` +
            `Feel free to reach out during business hours!`;
        }
        return "Sure! Which supplier would you like to contact? Just tell me their name.";
      }
      
      if (q.match(/see|show|view|get|find/i)) {
        return "Of course! What would you like to see?\n\n• All suppliers\n• Active/Inactive suppliers\n• Suppliers by product\n• Balance information\n• Contact details\n\nJust let me know!";
      }
    }

    // "I want to..." or "I need to..." statements
    if (q.match(/i (want|need|would like) to/i)) {
      if (q.match(/contact|call|reach/i)) {
        return "I can help you with that! Which supplier do you need to contact? Just give me their name.";
      }
      if (q.match(/find|see|know|check/i)) {
        return "What information are you looking for? I can help you find:\n\n• Supplier details\n• Product suppliers\n• Balance information\n• Contact info\n\nJust ask!";
      }
    }

    // ============ NATURAL "WHY/WHEN/WHERE" QUESTIONS ============
    
    // Why is supplier inactive?
    if (q.match(/why.*inactive|why.*not active/i)) {
      const supplierMatch = findSupplierByName(q, suppliers);
      if (supplierMatch) {
        if (supplierMatch.status === "Inactive") {
          return `❌ **${supplierMatch.supplierName}** is marked as Inactive.\n\n` +
            `**Notes:** ${supplierMatch.notes || 'No specific reason recorded'}\n\n` +
            `**Last Balance:** $${supplierMatch.accountBalance.toFixed(2)}\n\n` +
            `You may want to review their account or contact them to reactivate.`;
        } else {
          return `✅ Actually, **${supplierMatch.supplierName}** is **Active**, not inactive!`;
        }
      }
      const inactive = suppliers.filter(s => s.status === "Inactive");
      if (inactive.length > 0) {
        return `We have ${inactive.length} inactive supplier(s). Which one would you like to know about?`;
      }
      return "All our suppliers are currently active!";
    }

    // When/What time questions
    if (q.match(/when (do|should|can|is)|what time/i)) {
      if (q.match(/pay|payment|due/i)) {
        const supplierMatch = findSupplierByName(q, suppliers);
        if (supplierMatch) {
          return `💳 **Payment for ${supplierMatch.supplierName}:**\n\n` +
            `**Terms:** ${supplierMatch.paymentTerms}\n` +
            `**Current Balance:** $${supplierMatch.accountBalance.toFixed(2)}\n\n` +
            `Please check with accounting for exact due dates based on invoice dates.`;
        }
        return "Which supplier's payment schedule would you like to know about?";
      }
    }

    // Where questions
    if (q.match(/where (is|are|can i find)/i)) {
      if (q.match(/supplier|located/i)) {
        const supplierMatch = findSupplierByName(q, suppliers);
        if (supplierMatch) {
          return `📍 **${supplierMatch.supplierName} Location:**\n\n` +
            `**Address:** ${supplierMatch.address || 'Address not available'}\n` +
            `**Contact:** ${supplierMatch.phoneNumber}\n` +
            `**Email:** ${supplierMatch.email || 'N/A'}`;
        }
        return "Which supplier's location are you looking for?";
      }
    }

    // How much questions
    if (q.match(/how much (do|does)/i)) {
      if (q.match(/owe|debt|balance/i)) {
        const supplierMatch = findSupplierByName(q, suppliers);
        if (supplierMatch) {
          return `💰 **Balance for ${supplierMatch.supplierName}:**\n\n` +
            `We owe: **$${supplierMatch.accountBalance.toFixed(2)}**\n` +
            `Payment Terms: ${supplierMatch.paymentTerms}\n` +
            `Status: ${supplierMatch.status}`;
        }
        // If asking about all
        if (q.match(/all|total|everyone/i)) {
          const total = suppliers.reduce((sum, s) => sum + s.accountBalance, 0);
          return `💰 **Total Outstanding Balance:**\n\n` +
            `We owe a total of **$${total.toFixed(2)}** across all suppliers.\n\n` +
            `This includes ${suppliers.length} supplier(s).`;
        }
        return "Which supplier's balance would you like to know about?";
      }
    }

    // Which/What supplier questions
    if (q.match(/which supplier|what supplier/i)) {
      if (q.match(/best|top|highest|most reliable/i)) {
        const highest = suppliers.reduce((max, s) => 
          s.accountBalance > max.accountBalance ? s : max
        , suppliers[0]);
        return `⭐ Based on business volume, **${highest.supplierName}** appears to be our primary supplier.\n\n` +
          `**Balance:** $${highest.accountBalance.toFixed(2)}\n` +
          `**Status:** ${highest.status}\n` +
          `**Products:** ${highest.productsSupplied?.length || 0} items`;
      }
      
      if (q.match(/supplies|provide|sell/i)) {
        const productWords = q.split(' ').filter(w => 
          w.length > 3 && !['which', 'what', 'supplier', 'supplies', 'provides', 'sells'].includes(w)
        );
        
        if (productWords.length > 0) {
          const matchingSuppliers = suppliers.filter(s => 
            s.productsSupplied?.some(p => 
              productWords.some(kw => p.productName.toLowerCase().includes(kw))
            )
          );
          
          if (matchingSuppliers.length > 0) {
            const list = matchingSuppliers.map(s => 
              `• **${s.supplierName}** (${s.status})\n  📦 ${s.productsSupplied.filter(p => 
                productWords.some(kw => p.productName.toLowerCase().includes(kw))
              ).map(p => p.productName).join(', ')}`
            ).join('\n\n');
            return `🔍 **Suppliers for "${productWords.join(' ')}":**\n\n${list}`;
          }
        }
      }
    }

    // ============ STATISTICS & OVERVIEW QUERIES ============
    
    // Total count queries
    if (q.match(/how many|total|count|number of/i) && q.match(/supplier/i)) {
      const total = suppliers.length;
      const active = suppliers.filter(s => s.status === "Active").length;
      const inactive = suppliers.filter(s => s.status === "Inactive").length;
      return `📊 **Supplier Statistics:**\n\nTotal Suppliers: ${total}\n✅ Active: ${active}\n❌ Inactive: ${inactive}`;
    }

    // List all suppliers
    if (q.match(/list|show|all|display/i) && q.match(/supplier/i) && !q.match(/product|item/i)) {
      const list = suppliers.map(s => 
        `• ${s.supplierName} (${s.status}) - Balance: $${s.accountBalance.toFixed(2)}`
      ).join('\n');
      return `📋 **All Suppliers:**\n\n${list}`;
    }

    // ============ STATUS QUERIES ============
    
    if (q.match(/active.*supplier|supplier.*active/i)) {
      const active = suppliers.filter(s => s.status === "Active");
      if (!active.length) return "No active suppliers found.";
      const list = active.map(s => 
        `• ${s.supplierName} - Balance: $${s.accountBalance.toFixed(2)}`
      ).join('\n');
      return `✅ **Active Suppliers (${active.length}):**\n\n${list}`;
    }

    if (q.match(/inactive.*supplier|supplier.*inactive/i)) {
      const inactive = suppliers.filter(s => s.status === "Inactive");
      if (!inactive.length) return "No inactive suppliers found.";
      const list = inactive.map(s => 
        `• ${s.supplierName} - Balance: $${s.accountBalance.toFixed(2)}`
      ).join('\n');
      return `❌ **Inactive Suppliers (${inactive.length}):**\n\n${list}`;
    }

    // ============ BALANCE QUERIES ============
    
    // Highest/Lowest balance
    if (q.match(/highest|most|maximum|max/i) && q.match(/balance|owe|debt/i)) {
      const highest = suppliers.reduce((max, s) => 
        s.accountBalance > max.accountBalance ? s : max
      , suppliers[0]);
      return `💰 **Highest Balance:**\n\n${highest.supplierName} owes $${highest.accountBalance.toFixed(2)}\nStatus: ${highest.status}\nPayment Terms: ${highest.paymentTerms}`;
    }

    if (q.match(/lowest|least|minimum|min/i) && q.match(/balance|owe|debt/i)) {
      const lowest = suppliers.reduce((min, s) => 
        s.accountBalance < min.accountBalance ? s : min
      , suppliers[0]);
      return `💰 **Lowest Balance:**\n\n${lowest.supplierName} - $${lowest.accountBalance.toFixed(2)}\nStatus: ${lowest.status}\nPayment Terms: ${lowest.paymentTerms}`;
    }

    // Total balance/debt
    if (q.match(/total.*balance|sum.*balance|total.*debt|total.*owe/i)) {
      const total = suppliers.reduce((sum, s) => sum + s.accountBalance, 0);
      const avg = total / suppliers.length;
      return `💰 **Financial Overview:**\n\nTotal Outstanding: $${total.toFixed(2)}\nAverage per Supplier: $${avg.toFixed(2)}\nSuppliers with Debt: ${suppliers.filter(s => s.accountBalance > 0).length}`;
    }

    // Balance comparison queries
    const balanceMatch = q.match(/balance\s*(>|<|>=|<=|greater|less|more|above|below|over|under)\s*(\d+)/i);
    if (balanceMatch) {
      const operator = balanceMatch[1].toLowerCase();
      const amount = parseFloat(balanceMatch[2]);
      
      let filtered;
      let opText;
      if (operator.match(/greater|>|>=|more|above|over/)) {
        filtered = suppliers.filter(s => s.accountBalance > amount);
        opText = `greater than $${amount}`;
      } else {
        filtered = suppliers.filter(s => s.accountBalance < amount);
        opText = `less than $${amount}`;
      }
      
      if (!filtered.length) return `No suppliers found with balance ${opText}.`;
      
      const list = filtered.map(s => 
        `• ${s.supplierName}: $${s.accountBalance.toFixed(2)}`
      ).join('\n');
      return `💰 **Suppliers with balance ${opText} (${filtered.length}):**\n\n${list}`;
    }

    // ============ PRODUCT QUERIES ============
    
    // List all products supplied
    if (q.match(/what.*product|which.*product|list.*product|show.*product|all.*product/i)) {
      const allProducts = new Set();
      suppliers.forEach(s => {
        s.productsSupplied?.forEach(p => allProducts.add(p.productName));
      });
      
      if (allProducts.size === 0) return "No products have been supplied yet.";
      
      return `📦 **Products Supplied (${allProducts.size} unique products):**\n\n${[...allProducts].map(p => `• ${p}`).join('\n')}`;
    }

    // Search for product supplier
    if (q.match(/who.*suppl|which.*suppl|supplier.*for|supplies/i)) {
      const productKeywords = q.split(' ').filter(word => 
        word.length > 3 && !['which', 'supplier', 'supplies', 'supply', 'supplied', 'for', 'the', 'who'].includes(word)
      );
      
      if (productKeywords.length > 0) {
        const matchingSuppliers = suppliers.filter(s => 
          s.productsSupplied?.some(p => 
            productKeywords.some(kw => p.productName.toLowerCase().includes(kw))
          )
        );
        
        if (matchingSuppliers.length > 0) {
          const details = matchingSuppliers.map(s => {
            const products = s.productsSupplied
              .filter(p => productKeywords.some(kw => p.productName.toLowerCase().includes(kw)))
              .map(p => `${p.productName} (Qty: ${p.quantitySupplied})`)
              .join(', ');
            return `• **${s.supplierName}** (${s.status})\n  Products: ${products}\n  Contact: ${s.phoneNumber}`;
          }).join('\n\n');
          return `🔍 **Suppliers for "${productKeywords.join(' ')}":**\n\n${details}`;
        }
      }
    }

    // ============ CONTACT INFORMATION QUERIES ============
    
    if (q.match(/contact|phone|email|address|reach/i) && !q.includes('payment')) {
      // Try to find specific supplier
      const supplierMatch = findSupplierByName(q, suppliers);
      
      if (supplierMatch) {
        return `📞 **Contact Information - ${supplierMatch.supplierName}:**\n\n` +
          `Contact Person: ${supplierMatch.contactPerson || 'N/A'}\n` +
          `Phone: ${supplierMatch.phoneNumber || 'N/A'}\n` +
          `Email: ${supplierMatch.email || 'N/A'}\n` +
          `Address: ${supplierMatch.address || 'N/A'}`;
      }
      
      // Show all contacts
      const contacts = suppliers.map(s => 
        `• **${s.supplierName}**: ${s.phoneNumber} | ${s.email || 'No email'}`
      ).join('\n');
      return `📞 **Supplier Contacts:**\n\n${contacts}`;
    }

    // ============ PAYMENT TERMS QUERIES ============
    
    if (q.match(/payment|term|pay|when|due/i)) {
      const supplierMatch = findSupplierByName(q, suppliers);
      
      if (supplierMatch) {
        return `💳 **Payment Information - ${supplierMatch.supplierName}:**\n\n` +
          `Payment Terms: ${supplierMatch.paymentTerms}\n` +
          `Current Balance: $${supplierMatch.accountBalance.toFixed(2)}\n` +
          `Status: ${supplierMatch.status}`;
      }
      
      // Group by payment terms
      const termGroups = {};
      suppliers.forEach(s => {
        const term = s.paymentTerms || 'Not specified';
        if (!termGroups[term]) termGroups[term] = [];
        termGroups[term].push(s.supplierName);
      });
      
      const summary = Object.keys(termGroups).map(term => 
        `**${term}** (${termGroups[term].length}):\n${termGroups[term].map(n => `  • ${n}`).join('\n')}`
      ).join('\n\n');
      
      return `💳 **Payment Terms Breakdown:**\n\n${summary}`;
    }

    // ============ SPECIFIC SUPPLIER QUERIES ============
    
    // Try to find supplier by name
    const supplierMatch = findSupplierByName(q, suppliers);
    
    if (supplierMatch) {
      const products = supplierMatch.productsSupplied?.length > 0
        ? supplierMatch.productsSupplied.map(p => 
            `  • ${p.productName} (Qty: ${p.quantitySupplied})`
          ).join('\n')
        : '  None yet';
      
      return `📋 **${supplierMatch.supplierName}** - Detailed Information\n\n` +
        `**Status:** ${supplierMatch.status}\n` +
        `**Balance:** $${supplierMatch.accountBalance.toFixed(2)}\n` +
        `**Payment Terms:** ${supplierMatch.paymentTerms}\n\n` +
        `**Contact Information:**\n` +
        `  • Person: ${supplierMatch.contactPerson || 'N/A'}\n` +
        `  • Phone: ${supplierMatch.phoneNumber}\n` +
        `  • Email: ${supplierMatch.email || 'N/A'}\n` +
        `  • Address: ${supplierMatch.address || 'N/A'}\n\n` +
        `**Products Supplied:**\n${products}\n\n` +
        `**Notes:** ${supplierMatch.notes || 'None'}`;
    }

    // ============ COMPARISON & RECOMMENDATION QUERIES ============
    
    // Compare suppliers
    if (q.match(/compare|versus|vs|difference between/i)) {
      // Try to find two supplier names
      const supplierNames = suppliers.map(s => s.supplierName.toLowerCase());
      const matches = supplierNames.filter(name => q.includes(name));
      
      if (matches.length >= 2) {
        const s1 = suppliers.find(s => s.supplierName.toLowerCase() === matches[0]);
        const s2 = suppliers.find(s => s.supplierName.toLowerCase() === matches[1]);
        
        return `⚖️ **Comparison: ${s1.supplierName} vs ${s2.supplierName}**\n\n` +
          `**${s1.supplierName}:**\n` +
          `  • Status: ${s1.status}\n` +
          `  • Balance: $${s1.accountBalance.toFixed(2)}\n` +
          `  • Products: ${s1.productsSupplied?.length || 0}\n` +
          `  • Payment: ${s1.paymentTerms}\n\n` +
          `**${s2.supplierName}:**\n` +
          `  • Status: ${s2.status}\n` +
          `  • Balance: $${s2.accountBalance.toFixed(2)}\n` +
          `  • Products: ${s2.productsSupplied?.length || 0}\n` +
          `  • Payment: ${s2.paymentTerms}`;
      }
      return "I can compare suppliers for you! Please mention two supplier names, like: 'Compare ABC Suppliers and XYZ Trading'";
    }

    // Recommend/Suggest suppliers
    if (q.match(/recommend|suggest|best|should i|which one/i)) {
      if (q.match(/new|another|alternative|different/i)) {
        const active = suppliers.filter(s => s.status === "Active");
        if (active.length > 1) {
          const sorted = active.sort((a, b) => 
            (b.productsSupplied?.length || 0) - (a.productsSupplied?.length || 0)
          );
          const top3 = sorted.slice(0, 3);
          const list = top3.map((s, i) => 
            `${i + 1}. **${s.supplierName}**\n   • Products: ${s.productsSupplied?.length || 0}\n   • Payment: ${s.paymentTerms}\n   • Balance: $${s.accountBalance.toFixed(2)}`
          ).join('\n\n');
          return `⭐ **Top Active Suppliers:**\n\n${list}\n\nThese are our most established suppliers based on product variety.`;
        }
      }
      
      if (q.match(/for|product/i)) {
        return "I can help recommend suppliers! What product or category are you looking for?";
      }
      
      // General recommendation
      const mostReliable = suppliers
        .filter(s => s.status === "Active")
        .sort((a, b) => (b.productsSupplied?.length || 0) - (a.productsSupplied?.length || 0))[0];
      
      if (mostReliable) {
        return `⭐ Based on our records, **${mostReliable.supplierName}** is highly recommended.\n\n` +
          `They supply **${mostReliable.productsSupplied?.length || 0} products** and are consistently **${mostReliable.status}**.\n\n` +
          `Would you like their contact information?`;
      }
    }

    // "Should I..." questions (decision support)
    if (q.match(/should (i|we)|is it good to/i)) {
      if (q.match(/pay|settle|clear balance/i)) {
        const supplierMatch = findSupplierByName(q, suppliers);
        if (supplierMatch && supplierMatch.accountBalance > 0) {
          return `💡 **Payment Advice for ${supplierMatch.supplierName}:**\n\n` +
            `Outstanding: $${supplierMatch.accountBalance.toFixed(2)}\n` +
            `Terms: ${supplierMatch.paymentTerms}\n\n` +
            `I recommend paying according to the agreed terms to maintain a good relationship. Check with accounting for priority!`;
        }
      }
      
      if (q.match(/order|buy|purchase/i)) {
        return "To help you decide, I'd need to know:\n\n• What product do you need?\n• How much quantity?\n• Any specific supplier preference?\n\nI can then check which suppliers can fulfill your needs!";
      }
    }

    // Problem/Issue reporting
    if (q.match(/problem|issue|concern|complain|wrong/i)) {
      const supplierMatch = findSupplierByName(q, suppliers);
      if (supplierMatch) {
        return `📝 **Regarding ${supplierMatch.supplierName}:**\n\n` +
          `I can show you their details, but I can't log issues directly.\n\n` +
          `**Contact:** ${supplierMatch.phoneNumber}\n` +
          `**Email:** ${supplierMatch.email || 'N/A'}\n` +
          `**Notes:** ${supplierMatch.notes || 'None recorded'}\n\n` +
          `Please contact your supplier manager to log this issue properly.`;
      }
      return "I'm here to provide information, but I can't log issues. Please contact your supplier manager for problem reporting.";
    }

    // ============ HELP & SUGGESTIONS ============
    
    if (q.match(/help|what can|how to|guide|commands|options/i)) {
      return `🤖 **I can answer questions like:**\n\n` +
        `� **Natural Conversation:**\n` +
        `  • "Do we have coffee suppliers?"\n` +
        `  • "How much do we owe ABC Suppliers?"\n` +
        `  • "Can I contact XYZ Trading?"\n` +
        `  • "Which supplier is the best?"\n\n` +
        `📊 **Information:**\n` +
        `  • "How many suppliers?"\n` +
        `  • "Show active suppliers"\n` +
        `  • "Total balance?"\n\n` +
        `🔍 **Search:**\n` +
        `  • "Who supplies pizza?"\n` +
        `  • "Find [supplier name]"\n` +
        `  • "Highest balance?"\n\n` +
        `💡 **Advice:**\n` +
        `  • "Recommend a supplier"\n` +
        `  • "Compare ABC vs XYZ"\n` +
        `  • "Should I pay [supplier]?"\n\n` +
        `Just ask naturally - I understand!`;
    }

    // ============ SMART FALLBACK WITH SUGGESTIONS ============
    
    // Try to detect what user might be asking about
    const keywords = {
      contact: ['contact', 'phone', 'email', 'reach', 'call'],
      balance: ['owe', 'debt', 'balance', 'money', 'pay', 'payment'],
      product: ['product', 'item', 'supply', 'supplies', 'deliver'],
      status: ['active', 'inactive', 'working', 'available'],
      info: ['info', 'information', 'detail', 'about', 'tell']
    };
    
    let suggestion = '';
    for (const [category, words] of Object.entries(keywords)) {
      if (words.some(word => q.includes(word))) {
        switch(category) {
          case 'contact':
            suggestion = '\n\n💡 Tip: Try "How can I contact [supplier name]?" or "Show all contacts"';
            break;
          case 'balance':
            suggestion = '\n\n💡 Tip: Try "What\'s the balance for [supplier]?" or "Show highest balance"';
            break;
          case 'product':
            suggestion = '\n\n💡 Tip: Try "Who supplies [product]?" or "What products are supplied?"';
            break;
          case 'status':
            suggestion = '\n\n💡 Tip: Try "Show active suppliers" or "List inactive suppliers"';
            break;
          case 'info':
            suggestion = '\n\n💡 Tip: Try "Tell me about [supplier name]" or "Show all suppliers"';
            break;
        }
        break;
      }
    }
    
    return `🤔 Hmm, I didn't quite understand that.${suggestion}\n\n` +
      `**Try asking:**\n` +
      `• "Do we have coffee suppliers?"\n` +
      `• "How much do we owe [supplier]?"\n` +
      `• "Which supplier has the highest balance?"\n` +
      `• "Show me [supplier name] details"\n` +
      `• "Can I contact [supplier]?"\n\n` +
      `Type **"help"** for more examples, or just ask naturally!`;
  };

  // Helper function to find supplier by name (fuzzy matching)
  const findSupplierByName = (query, suppliers) => {
    const q = query.toLowerCase();
    
    // Exact match first
    let match = suppliers.find(s => 
      q.includes(s.supplierName.toLowerCase())
    );
    
    if (match) return match;
    
    // Fuzzy match - check if any word in query matches supplier name
    const words = q.split(' ').filter(w => w.length > 2);
    match = suppliers.find(s => {
      const supplierWords = s.supplierName.toLowerCase().split(' ');
      return words.some(w => supplierWords.some(sw => sw.includes(w) || w.includes(sw)));
    });
    
    return match;
  };

  const handleSend = () => {
    if (!input.trim()) return;

    const userMessage = { sender: "user", text: input };
    setMessages((prev) => [...prev, userMessage]);

    // Show typing indicator
    const typingMessage = { sender: "bot", text: "Typing...", isTyping: true };
    setMessages((prev) => [...prev, typingMessage]);

    // Simulate processing delay for better UX
    setTimeout(() => {
      const botReply = processQuery(input, suppliers);
      
      // Remove typing indicator and add real response
      setMessages((prev) => {
        const filtered = prev.filter(m => !m.isTyping);
        return [...filtered, { sender: "bot", text: botReply }];
      });
    }, 500);

    setInput("");
  };

  const handleQuickQuestion = (question) => {
    setInput(question);
    // Auto-send after a brief delay
    setTimeout(() => {
      if (question.trim()) {
        const userMessage = { sender: "user", text: question };
        setMessages((prev) => [...prev, userMessage]);
        
        const botReply = processQuery(question, suppliers);
        const botMessage = { sender: "bot", text: botReply };
        setMessages((prev) => [...prev, botMessage]);
        
        setInput("");
      }
    }, 100);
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
                className={`chatMessage ${m.sender === "bot" ? "bot" : "user"} ${m.isTyping ? "typing" : ""}`}
              >
                {m.isTyping ? (
                  <div className="typingIndicator">
                    <span></span>
                    <span></span>
                    <span></span>
                  </div>
                ) : (
                  m.text.split("\n").map((line, idx) => (
                    <div key={idx}>{line}</div>
                  ))
                )}
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>

          {/* Quick Suggestions */}
          {messages.length <= 2 && (
            <div className="quickSuggestions">
              <button onClick={() => handleQuickQuestion("How many suppliers do we have?")}>
                📊 How many suppliers?
              </button>
              <button onClick={() => handleQuickQuestion("Show me all active suppliers")}>
                ✅ Active suppliers
              </button>
              <button onClick={() => handleQuickQuestion("Which supplier has the highest balance?")}>
                💰 Highest balance
              </button>
              <button onClick={() => handleQuickQuestion("What products are supplied?")}>
                📦 All products
              </button>
              <button onClick={() => handleQuickQuestion("Recommend a good supplier")}>
                ⭐ Recommend
              </button>
            </div>
          )}

          <div className="chatInput">
            <input
              type="text"
              placeholder="Ask anything about suppliers..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSend()}
            />
            <button onClick={handleSend}>
              {input.trim() ? "Send 📤" : "💬"}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}

export default SupplierChatbot;