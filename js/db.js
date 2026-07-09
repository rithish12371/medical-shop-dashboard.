// Medical Shop - Client-side Database Engine using localStorage
// Provides high-fidelity mock data and CRUD functions

const DB_KEY = 'MEDICAL_SHOP_DB';
window.DB_KEY = DB_KEY; // Expose globally for backup/restore in app.js

// Define helper function to get current dates relative to today
const getRelativeDate = (offsetDays) => {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return d.toISOString().split('T')[0];
};

// Initial Mock Data
const INITIAL_DB = {
  medicines: [
    {
      id: 'MED-0001',
      name: 'Amoxicillin 500mg',
      genericName: 'Amoxicillin Trihydrate',
      brand: 'Amoxil',
      manufacturer: 'GSK Pharmaceuticals',
      sku: 'AMX-500-GSK',
      barcode: '8901234567890',
      qrCode: 'QR-AMX-500',
      batchNumber: 'AM2601A',
      expiryDate: getRelativeDate(180), // 6 months from now
      mfgDate: getRelativeDate(-90),
      gst: 12,
      purchasePrice: 45.00,
      sellingPrice: 65.50,
      currentStock: 120,
      minStock: 20,
      maxStock: 500,
      rackNumber: 'Rack A-3',
      category: 'Prescription Medicines',
      schedule: 'H',
      image: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=300&auto=format&fit=crop&q=60'
    },
    {
      id: 'MED-0002',
      name: 'Xanax 0.5mg',
      genericName: 'Alprazolam',
      brand: 'Pfizer',
      manufacturer: 'Pfizer Inc.',
      sku: 'XAN-05-PFZ',
      barcode: '8901234567891',
      qrCode: 'QR-XAN-05',
      batchNumber: 'XN9923',
      expiryDate: getRelativeDate(120),
      mfgDate: getRelativeDate(-120),
      gst: 18,
      purchasePrice: 120.00,
      sellingPrice: 165.00,
      currentStock: 45,
      minStock: 15,
      maxStock: 150,
      rackNumber: 'Rack Safe-1',
      category: 'Prescription Medicines',
      schedule: 'X', // Controlled drug
      image: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=300&auto=format&fit=crop&q=60'
    },
    {
      id: 'MED-0003',
      name: 'Paracetamol 650mg',
      genericName: 'Acetaminophen',
      brand: 'Dolo 650',
      manufacturer: 'Micro Labs',
      sku: 'DOL-650-MIC',
      barcode: '8901234567892',
      qrCode: 'QR-DOL-650',
      batchNumber: 'DL3045',
      expiryDate: getRelativeDate(240),
      mfgDate: getRelativeDate(-30),
      gst: 5,
      purchasePrice: 12.00,
      sellingPrice: 20.00,
      currentStock: 18, // Low stock alert! (minStock is 50)
      minStock: 50,
      maxStock: 1000,
      rackNumber: 'Rack B-1',
      category: 'OTC Medicines',
      schedule: 'None',
      image: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=300&auto=format&fit=crop&q=60'
    },
    {
      id: 'MED-0004',
      name: 'Lipitor 10mg',
      genericName: 'Atorvastatin',
      brand: 'Pfizer',
      manufacturer: 'Pfizer Inc.',
      sku: 'LIP-10-PFZ',
      barcode: '8901234567893',
      qrCode: 'QR-LIP-10',
      batchNumber: 'LP8762',
      expiryDate: getRelativeDate(-15), // Expired!
      mfgDate: getRelativeDate(-380),
      gst: 12,
      purchasePrice: 180.00,
      sellingPrice: 245.00,
      currentStock: 60,
      minStock: 20,
      maxStock: 300,
      rackNumber: 'Rack C-2',
      category: 'Prescription Medicines',
      schedule: 'H',
      image: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=300&auto=format&fit=crop&q=60'
    },
    {
      id: 'MED-0005',
      name: 'Augmentin 625 DUO',
      genericName: 'Amoxicillin + Clavulanate Potassium',
      brand: 'Augmentin',
      manufacturer: 'GSK Pharmaceuticals',
      sku: 'AUG-625-GSK',
      barcode: '8901234567894',
      qrCode: 'QR-AUG-625',
      batchNumber: 'AU1129',
      expiryDate: getRelativeDate(5), // Near Expiry Alert!
      mfgDate: getRelativeDate(-175),
      gst: 12,
      purchasePrice: 110.00,
      sellingPrice: 148.50,
      currentStock: 75,
      minStock: 15,
      maxStock: 250,
      rackNumber: 'Rack A-2',
      category: 'Prescription Medicines',
      schedule: 'H1', // Schedule H1
      image: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=300&auto=format&fit=crop&q=60'
    },
    {
      id: 'MED-0006',
      name: 'Omeprazole 20mg',
      genericName: 'Omeprazole',
      brand: 'Omez',
      manufacturer: 'Dr. Reddy Labs',
      sku: 'OMZ-20-DRD',
      barcode: '8901234567895',
      qrCode: 'QR-OMZ-20',
      batchNumber: 'OM7762',
      expiryDate: getRelativeDate(360),
      mfgDate: getRelativeDate(-10),
      gst: 12,
      purchasePrice: 22.00,
      sellingPrice: 35.00,
      currentStock: 450,
      minStock: 50,
      maxStock: 1000,
      rackNumber: 'Rack B-4',
      category: 'OTC Medicines',
      schedule: 'None',
      image: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=300&auto=format&fit=crop&q=60'
    },
    {
      id: 'MED-0007',
      name: 'BP Monitor Smart',
      genericName: 'Sphygmomanometer Digital',
      brand: 'Omron Hem 7120',
      manufacturer: 'Omron Healthcare',
      sku: 'OMR-BP-7120',
      barcode: '8901234567896',
      qrCode: 'QR-OMR-BP',
      batchNumber: 'BP2590',
      expiryDate: getRelativeDate(1000),
      mfgDate: getRelativeDate(-60),
      gst: 18,
      purchasePrice: 1400.00,
      sellingPrice: 1999.00,
      currentStock: 15,
      minStock: 5,
      maxStock: 50,
      rackNumber: 'Cabinet Top-2',
      category: 'Medical Equipment',
      schedule: 'None',
      image: 'https://images.unsplash.com/photo-1603398938378-e54eab446dde?w=300&auto=format&fit=crop&q=60'
    },
    {
      id: 'MED-0008',
      name: 'Vitamin C + Zinc 500mg',
      genericName: 'Ascorbic Acid + Zinc Oxide',
      brand: 'Limcee',
      manufacturer: 'Abbott Healthcare',
      sku: 'LIM-500-ABB',
      barcode: '8901234567897',
      qrCode: 'QR-LIM-500',
      batchNumber: 'LC4401',
      expiryDate: getRelativeDate(500),
      mfgDate: getRelativeDate(-45),
      gst: 18,
      purchasePrice: 15.00,
      sellingPrice: 28.00,
      currentStock: 0, // Out of Stock!
      minStock: 100,
      maxStock: 2000,
      rackNumber: 'Rack D-1',
      category: 'Vitamins',
      schedule: 'None',
      image: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=300&auto=format&fit=crop&q=60'
    }
  ],
  suppliers: [
    {
      id: 'SUP-0001',
      name: 'Astra Biotech Distributors',
      gstNumber: '29AAAAA1111A1Z1',
      contact: '+91 98765 43210',
      email: 'sales@astrabiotech.com',
      address: 'Industrial Area Phase 2, Bangalore, KA, 560001',
      balance: 14500.00
    },
    {
      id: 'SUP-0002',
      name: 'MedLife Pharma Agencies',
      gstNumber: '27BBBBB2222B2Z2',
      contact: '+91 87654 32109',
      email: 'orders@medlifepharma.com',
      address: 'Chembur Colony Road, Mumbai, MH, 400071',
      balance: 0.00
    },
    {
      id: 'SUP-0003',
      name: 'Apex Healthcare Logistix',
      gstNumber: '19CCCCC3333C3Z3',
      contact: '+91 76543 21098',
      email: 'billing@apexhl.com',
      address: 'Salt Lake Sector V, Kolkata, WB, 700091',
      balance: 32800.00 // Pending payment!
    }
  ],
  customers: [
    {
      id: 'CUST-0001',
      name: 'Rahul Sharma',
      phone: '9988776655',
      email: 'rahul.sharma@example.com',
      address: 'Flat 402, Green Glen Layout, Bangalore, 560103',
      loyaltyPoints: 320,
      membership: 'Gold'
    },
    {
      id: 'CUST-0002',
      name: 'Anjali Nair',
      phone: '9876543212',
      email: 'anjali.n@example.com',
      address: '320, 5th Cross, Indiranagar, Bangalore, 560038',
      loyaltyPoints: 120,
      membership: 'Silver'
    },
    {
      id: 'CUST-0003',
      name: 'Robert D\'Souza',
      phone: '8877665544',
      email: 'robert.d@example.com',
      address: 'Richards Town, Bangalore, 560084',
      loyaltyPoints: 15,
      membership: 'Regular'
    }
  ],
  doctors: [
    {
      id: 'DOC-0001',
      name: 'Dr. Vivek Murthy',
      license: 'KMC-89304',
      specialization: 'General Medicine',
      hospital: 'Manipal Hospitals'
    },
    {
      id: 'DOC-0002',
      name: 'Dr. Priya Sen',
      license: 'KMC-44512',
      specialization: 'Pediatrician',
      hospital: 'Cloudnine Clinic'
    },
    {
      id: 'DOC-0003',
      name: 'Dr. Arthur Conan',
      license: 'KMC-11234',
      specialization: 'Neurologist',
      hospital: 'Apollo Hospitals'
    }
  ],
  prescriptions: [
    {
      id: 'PRSC-0001',
      patientName: 'Rahul Sharma',
      patientPhone: '9988776655',
      doctorName: 'Dr. Vivek Murthy',
      doctorLicense: 'KMC-89304',
      medicines: [
        { name: 'Amoxicillin 500mg', qty: 15 },
        { name: 'Paracetamol 650mg', qty: 10 }
      ],
      uploadDate: getRelativeDate(-2),
      imagePath: 'simulated_prescription_1.png',
      status: 'Verified',
      schedule: 'H'
    },
    {
      id: 'PRSC-0002',
      patientName: 'Anjali Nair',
      patientPhone: '9876543212',
      doctorName: 'Dr. Priya Sen',
      doctorLicense: 'KMC-44512',
      medicines: [
        { name: 'Augmentin 625 DUO', qty: 10 }
      ],
      uploadDate: getRelativeDate(0),
      imagePath: 'simulated_prescription_2.pdf',
      status: 'Pending',
      schedule: 'H1'
    }
  ],
  sales: [
    {
      id: 'INV-2026-0001',
      date: getRelativeDate(-5),
      customerName: 'Rahul Sharma',
      customerId: 'CUST-0001',
      items: [
        { medicineId: 'MED-0001', name: 'Amoxicillin 500mg', quantity: 10, price: 65.50, gst: 12, total: 655.00 },
        { medicineId: 'MED-0003', name: 'Paracetamol 650mg', quantity: 5, price: 20.00, gst: 5, total: 100.00 }
      ],
      subtotal: 755.00,
      gstAmount: 83.60,
      discount: 37.75, // 5%
      coupon: 'WELCOME5',
      total: 800.85,
      paymentMethod: 'UPI',
      prescriptionId: 'PRSC-0001'
    },
    {
      id: 'INV-2026-0002',
      date: getRelativeDate(-2),
      customerName: 'Anjali Nair',
      customerId: 'CUST-0002',
      items: [
        { medicineId: 'MED-0006', name: 'Omeprazole 20mg', quantity: 15, price: 35.00, gst: 12, total: 525.00 }
      ],
      subtotal: 525.00,
      gstAmount: 63.00,
      discount: 0.00,
      coupon: '',
      total: 588.00,
      paymentMethod: 'Card',
      prescriptionId: ''
    },
    {
      id: 'INV-2026-0003',
      date: getRelativeDate(0),
      customerName: 'Walk-in Customer',
      customerId: '',
      items: [
        { medicineId: 'MED-0003', name: 'Paracetamol 650mg', quantity: 3, price: 20.00, gst: 5, total: 60.00 }
      ],
      subtotal: 60.00,
      gstAmount: 3.00,
      discount: 0.00,
      coupon: '',
      total: 63.00,
      paymentMethod: 'Cash',
      prescriptionId: ''
    }
  ],
  purchaseOrders: [
    {
      id: 'PO-2026-0001',
      supplierId: 'SUP-0001',
      supplierName: 'Astra Biotech Distributors',
      date: getRelativeDate(-10),
      items: [
        { medicineId: 'MED-0001', name: 'Amoxicillin 500mg', quantity: 50, purchasePrice: 45.00 }
      ],
      total: 2250.00,
      status: 'Received'
    },
    {
      id: 'PO-2026-0002',
      supplierId: 'SUP-0003',
      supplierName: 'Apex Healthcare Logistix',
      date: getRelativeDate(-1),
      items: [
        { medicineId: 'MED-0008', name: 'Vitamin C + Zinc 500mg', quantity: 500, purchasePrice: 15.00 }
      ],
      total: 7500.00,
      status: 'Pending'
    }
  ],
  payments: [
    {
      id: 'TXN-0001',
      date: getRelativeDate(-10),
      partyName: 'Astra Biotech Distributors',
      type: 'Supplier Payment',
      amount: 2250.00,
      method: 'Bank Transfer'
    },
    {
      id: 'TXN-0002',
      date: getRelativeDate(-5),
      partyName: 'Rahul Sharma',
      type: 'Sales Payment',
      amount: 800.85,
      method: 'UPI'
    }
  ],
  notifications: [
    {
      id: 'NOT-0001',
      type: 'Low Stock',
      message: 'Paracetamol 650mg is running low on stock (18 remaining, min stock is 50).',
      date: getRelativeDate(0) + ' 09:15',
      read: false
    },
    {
      id: 'NOT-0002',
      type: 'Expiry',
      message: 'Lipitor 10mg batch LP8762 has expired on ' + getRelativeDate(-15),
      date: getRelativeDate(-1) + ' 18:00',
      read: false
    },
    {
      id: 'NOT-0003',
      type: 'Expiry',
      message: 'Augmentin 625 DUO batch AU1129 is expiring in 5 days!',
      date: getRelativeDate(0) + ' 08:00',
      read: false
    },
    {
      id: 'NOT-0004',
      type: 'License',
      message: 'Retail Drug License No. KA-BGL-123456 expires in 45 days. Renew soon.',
      date: getRelativeDate(-2) + ' 10:00',
      read: true
    }
  ],
  auditLogs: [
    {
      id: 'LOG-0001',
      user: 'admin_user',
      role: 'Admin',
      action: 'User Login',
      timestamp: getRelativeDate(0) + ' 08:30:11'
    },
    {
      id: 'LOG-0002',
      user: 'pharmacist_nisha',
      role: 'Pharmacist',
      action: 'Dispensed Prescription PRSC-0001',
      timestamp: getRelativeDate(-5) + ' 11:20:45'
    },
    {
      id: 'LOG-0003',
      user: 'admin_user',
      role: 'Admin',
      action: 'Stock adjustment for Lipitor 10mg (Expired)',
      timestamp: getRelativeDate(-1) + ' 16:45:00'
    }
  ],
  complianceRecords: [
    {
      id: 'COMP-0001',
      type: 'Schedule H Sales Register',
      details: 'Sold Amoxicillin 500mg (10 tabs) to Rahul Sharma. Prescribed by Dr. Vivek Murthy.',
      date: getRelativeDate(-5)
    },
    {
      id: 'COMP-0002',
      type: 'Schedule X Register',
      details: 'Xanax 0.5mg (15 tabs) stock verification by Drug Inspector.',
      date: getRelativeDate(-15)
    },
    {
      id: 'COMP-0003',
      type: 'Expired Medicine Disposal',
      details: 'Disposed of 100 tabs of Expired Lipitor 10mg. Batch LP8762. Safely incinerated.',
      date: getRelativeDate(-1)
    }
  ],
  settings: {
    businessName: 'Medical Shop',
    gstNumber: '29ABCDE1234F1Z5',
    drugLicense: 'DL-20839/KA-BGL',
    address: '12, Mahatma Gandhi Road, Bangalore, Karnataka, 560001',
    phone: '+91 80 2345 6789',
    email: 'contact@medicalshop.com',
    taxRate: 18,
    receiptPrinter: 'Thermal 80mm POS-80',
    lowStockThreshold: 20
  },
  staff: [
    { id: 'STF-0001', name: 'Admin Administrator', username: 'admin_user', role: 'Admin', shift: 'General (09:00 - 18:00)', attendance: 'Present' },
    { id: 'STF-0002', name: 'Nisha Pillai', username: 'pharmacist_nisha', role: 'Pharmacist', shift: 'Morning (07:00 - 15:00)', attendance: 'Present' },
    { id: 'STF-0003', name: 'Vikram Singh', username: 'cashier_vikram', role: 'Cashier', shift: 'Evening (15:00 - 23:00)', attendance: 'Present' },
    { id: 'STF-0004', name: 'Sanjay Dutt', username: 'manager_sanjay', role: 'Store Manager', shift: 'General (09:00 - 18:00)', attendance: 'Present' }
  ],
  currentUser: {
    name: 'Admin Administrator',
    username: 'admin_user',
    role: 'Admin'
  }
};

// Database class helper
class MedicalShopDB {
  constructor() {
    if (!localStorage.getItem(DB_KEY)) {
      this.save(INITIAL_DB);
    }
  }

  // Load complete state
  load() {
    try {
      const data = localStorage.getItem(DB_KEY);
      return JSON.parse(data);
    } catch (e) {
      console.error('Error loading DB, resetting to defaults', e);
      this.save(INITIAL_DB);
      return INITIAL_DB;
    }
  }

  // Save complete state
  save(data) {
    localStorage.setItem(DB_KEY, JSON.stringify(data));
  }

  // Helper getters/setters for collections
  getCollection(name) {
    const db = this.load();
    return db[name] || [];
  }

  saveCollection(name, data) {
    const db = this.load();
    db[name] = data;
    this.save(db);
  }

  // CRUD for generic collections
  getAll(collection) {
    return this.getCollection(collection);
  }

  getById(collection, id) {
    return this.getCollection(collection).find(item => item.id === id);
  }

  create(collection, item, idPrefix = 'ID') {
    const list = this.getCollection(collection);
    
    // Generate id if not provided
    if (!item.id) {
      const index = list.length + 1;
      item.id = `${idPrefix}-${String(index).padStart(4, '0')}`;
    }

    list.unshift(item); // Add to beginning
    this.saveCollection(collection, list);
    
    // Audit Log automatic addition
    this.logAction(`Created ${collection} item: ${item.id} (${item.name || item.customerName || item.supplierName || ''})`);

    return item;
  }

  update(collection, id, updatedItem) {
    const list = this.getCollection(collection);
    const index = list.findIndex(item => item.id === id);
    if (index !== -1) {
      list[index] = { ...list[index], ...updatedItem };
      this.saveCollection(collection, list);
      this.logAction(`Updated ${collection} item: ${id}`);
      return true;
    }
    return false;
  }

  delete(collection, id) {
    const list = this.getCollection(collection);
    const filtered = list.filter(item => item.id !== id);
    if (filtered.length !== list.length) {
      this.saveCollection(collection, filtered);
      this.logAction(`Deleted ${collection} item: ${id}`);
      return true;
    }
    return false;
  }

  // Settings helpers
  getSettings() {
    const db = this.load();
    return db.settings;
  }

  saveSettings(newSettings) {
    const db = this.load();
    db.settings = { ...db.settings, ...newSettings };
    this.save(db);
    this.logAction('Updated application settings');
  }

  // Authentication Mock
  getCurrentUser() {
    const db = this.load();
    return db.currentUser;
  }

  setCurrentUser(user) {
    const db = this.load();
    db.currentUser = user;
    this.save(db);
    this.logAction(`User logged in: ${user.username}`);
  }

  // Dynamic Audit Log writer
  logAction(action) {
    const db = this.load();
    const user = db.currentUser || { name: 'System', role: 'System', username: 'system' };
    const log = {
      id: `LOG-${String(db.auditLogs.length + 1).padStart(4, '0')}`,
      user: user.username,
      role: user.role,
      action: action,
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19)
    };
    db.auditLogs.unshift(log);
    
    // Keep logs under 200 items to avoid localStorage bloat
    if (db.auditLogs.length > 200) {
      db.auditLogs = db.auditLogs.slice(0, 200);
    }
    
    db.auditLogs = db.auditLogs;
    this.save(db);
  }

  // Stock depletion when billing
  processSale(saleData) {
    const db = this.load();
    const invoiceId = `INV-2026-${String(db.sales.length + 1).padStart(4, '0')}`;
    
    const newSale = {
      id: invoiceId,
      date: new Date().toISOString().split('T')[0],
      customerName: saleData.customerName || 'Walk-in Customer',
      customerId: saleData.customerId || '',
      items: saleData.items,
      subtotal: saleData.subtotal,
      gstAmount: saleData.gstAmount,
      discount: saleData.discount,
      coupon: saleData.coupon || '',
      total: saleData.total,
      paymentMethod: saleData.paymentMethod,
      prescriptionId: saleData.prescriptionId || ''
    };

    // Deduct stock and register compliance if schedule requires
    saleData.items.forEach(item => {
      const medIndex = db.medicines.findIndex(m => m.id === item.medicineId);
      if (medIndex !== -1) {
        const med = db.medicines[medIndex];
        med.currentStock = Math.max(0, med.currentStock - item.quantity);
        
        // Add Low Stock Notification if applicable
        if (med.currentStock <= med.minStock) {
          const alertId = `NOT-${String(db.notifications.length + 1).padStart(4, '0')}`;
          db.notifications.unshift({
            id: alertId,
            type: 'Low Stock',
            message: `${med.name} is running low on stock (${med.currentStock} remaining, min stock is ${med.minStock}).`,
            date: new Date().toISOString().replace('T', ' ').substring(0, 16),
            read: false
          });
        }

        // Compliance check for Schedule H, H1, X
        if (med.schedule && med.schedule !== 'None') {
          const compId = `COMP-${String(db.complianceRecords.length + 1).padStart(4, '0')}`;
          db.complianceRecords.unshift({
            id: compId,
            type: `Schedule ${med.schedule} Sales Register`,
            details: `Sold ${med.name} (${item.quantity} units) to ${newSale.customerName}. Prescribed by ${saleData.doctorName || 'N/A'}. (License: ${saleData.doctorLicense || 'N/A'})`,
            date: newSale.date
          });
        }
      }
    });

    // Add points to customer
    if (saleData.customerId) {
      const custIndex = db.customers.findIndex(c => c.id === saleData.customerId);
      if (custIndex !== -1) {
        // 1 point for every 10 rupees spent
        const pointsAdded = Math.floor(newSale.total / 10);
        db.customers[custIndex].loyaltyPoints += pointsAdded;
      }
    }

    // Add sale
    db.sales.unshift(newSale);

    // Add financial payment log
    db.payments.unshift({
      id: `TXN-${String(db.payments.length + 1).padStart(4, '0')}`,
      date: newSale.date,
      partyName: newSale.customerName,
      type: 'Sales Payment',
      amount: newSale.total,
      method: newSale.paymentMethod
    });

    // Audit log
    const user = db.currentUser || { username: 'cashier_user' };
    db.auditLogs.unshift({
      id: `LOG-${String(db.auditLogs.length + 1).padStart(4, '0')}`,
      user: user.username,
      role: user.role || 'Cashier',
      action: `Generated Invoice ${invoiceId} for ${newSale.customerName}. Total: ₹${newSale.total.toFixed(2)}`,
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19)
    });

    this.save(db);
    return newSale;
  }

  // Stock replenishment / Purchase Order arrival
  receivePurchaseOrder(poId) {
    const db = this.load();
    const poIndex = db.purchaseOrders.findIndex(p => p.id === poId);
    if (poIndex === -1) return false;
    
    const po = db.purchaseOrders[poIndex];
    if (po.status === 'Received') return false; // Already received

    // Mark as received
    po.status = 'Received';

    // Restock medicines
    po.items.forEach(item => {
      const medIndex = db.medicines.findIndex(m => m.id === item.medicineId);
      if (medIndex !== -1) {
        db.medicines[medIndex].currentStock += Number(item.quantity);
      }
    });

    // Adjust supplier balance (add outstanding amount)
    const supIndex = db.suppliers.findIndex(s => s.id === po.supplierId);
    if (supIndex !== -1) {
      db.suppliers[supIndex].balance += po.total;
    }

    // Add transaction log
    db.auditLogs.unshift({
      id: `LOG-${String(db.auditLogs.length + 1).padStart(4, '0')}`,
      user: db.currentUser.username,
      role: db.currentUser.role,
      action: `Received Goods for PO ${po.id}. Restocked items. Outstanding Supplier Balance increased by ₹${po.total}`,
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19)
    });

    this.save(db);
    return true;
  }
}

// Instantiate database export
window.AppDB = new MedicalShopDB();
console.log('Medical Shop Database loaded successfully');
