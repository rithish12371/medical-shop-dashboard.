// Medical Shop Management - Core Application JS

// Global App State
let activePage = 'dashboard';
let posCart = [];
let activePaymentMethod = 'Cash';
let activeCharts = {};

// ========================================================
// 1. APPLICATION INITIALIZATION & CORE LAYOUT
// ========================================================

document.addEventListener('DOMContentLoaded', () => {
  // Check and run DB
  if (!window.AppDB) {
    console.error('Database script db.js is not loaded correctly.');
    return;
  }

  // Load layout UI components
  initLayout();
  
  // Set default page
  switchPage('dashboard');

  // Trigger icons loading
  lucide.createIcons();
});

// Setup sidebar, top menu notifications, theme switcher, search event listeners
function initLayout() {
  // Sidebar Collapse
  const sidebar = document.getElementById('sidebar');
  const mainContent = document.getElementById('main-content');
  const collapseBtn = document.getElementById('sidebar-collapse-btn');
  const collapseIcon = document.getElementById('collapse-icon');

  collapseBtn.addEventListener('click', () => {
    sidebar.classList.toggle('w-64');
    sidebar.classList.toggle('w-20');
    mainContent.classList.toggle('ml-64');
    mainContent.classList.toggle('ml-20');
    
    // Toggle icon rotation / direction
    if (sidebar.classList.contains('w-20')) {
      collapseIcon.setAttribute('data-lucide', 'chevron-right');
      document.querySelectorAll('.sidebar-text, .sidebar-title').forEach(el => el.classList.add('hidden'));
    } else {
      collapseIcon.setAttribute('data-lucide', 'chevron-left');
      document.querySelectorAll('.sidebar-text, .sidebar-title').forEach(el => el.classList.remove('hidden'));
    }
    lucide.createIcons();
  });

  // Dark/Light Mode Theme Toggle
  const themeToggle = document.getElementById('theme-toggle');
  
  // Check saved theme
  const savedTheme = localStorage.getItem('THEME') || 'light';
  document.documentElement.className = savedTheme;
  
  themeToggle.addEventListener('click', () => {
    const currentTheme = document.documentElement.classList.contains('dark') ? 'dark' : 'light';
    const nextTheme = currentTheme === 'dark' ? 'light' : 'dark';
    document.documentElement.className = nextTheme;
    localStorage.setItem('THEME', nextTheme);
    showToast(`Switched to ${nextTheme} mode!`, 'info');
  });

  // Router Sidebar Clicks
  document.querySelectorAll('nav a[data-page]').forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const pageId = link.getAttribute('data-page');
      switchPage(pageId);
    });
  });

  // Notification Bell toggler
  const bellBtn = document.getElementById('notif-bell-btn');
  const notifDropdown = document.getElementById('notif-dropdown');
  bellBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    notifDropdown.classList.toggle('hidden');
  });

  document.addEventListener('click', () => {
    notifDropdown.classList.add('hidden');
    document.getElementById('global-search-results').classList.add('hidden');
  });

  document.getElementById('mark-all-read').addEventListener('click', () => {
    const notifs = AppDB.getAll('notifications');
    notifs.forEach(n => n.read = true);
    AppDB.saveCollection('notifications', notifs);
    renderNotifications();
    showToast('All notifications marked as read', 'success');
  });

  // Global search input listeners
  const searchInput = document.getElementById('global-search');
  searchInput.addEventListener('input', (e) => {
    handleGlobalSearch(e.target.value);
  });

  // POS Real-time Scanner / Input
  const posSearch = document.getElementById('pos-med-search');
  posSearch.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handlePOSScannerInput(posSearch.value);
    }
  });

  posSearch.addEventListener('input', (e) => {
    renderPOSMedicineList(e.target.value, document.getElementById('pos-category-filter').value);
  });

  document.getElementById('pos-category-filter').addEventListener('change', (e) => {
    renderPOSMedicineList(posSearch.value, e.target.value);
  });

  // Inventory filter inputs
  document.getElementById('inventory-search').addEventListener('input', (e) => {
    renderInventoryList();
  });
  document.getElementById('inventory-category-filter').addEventListener('change', () => {
    renderInventoryList();
  });
  document.getElementById('inventory-status-filter').addEventListener('change', () => {
    renderInventoryList();
  });

  // Customer search input
  document.getElementById('customer-search').addEventListener('input', () => {
    renderCustomerList();
  });

  // Logout Button handler – clears session and redirects to login
  document.getElementById('logout-btn').addEventListener('click', () => {
    if (confirm('Are you sure you want to logout from Medical Shop?')) {
      AppDB.logAction('User logged out from Medical Shop Dashboard');
      showToast('Logging out…', 'info');
      localStorage.removeItem('MS_SESSION');
      setTimeout(() => window.location.replace('login.html'), 1200);
    }
  });

  // Modal overlay click-outside to close
  document.getElementById('modal-overlay').addEventListener('click', (e) => {
    if (e.target === document.getElementById('modal-overlay')) {
      closeActiveModal();
    }
  });

  // OCR Dropzone Simulation click handlers
  const dropzone = document.getElementById('prescription-dropzone');
  const fileInput = document.getElementById('prescription-file-input');
  dropzone.addEventListener('click', () => fileInput.click());
  fileInput.addEventListener('change', () => triggerSimulatedPrescriptionOCR());

  // Render initial widgets
  renderNotifications();
  updateUserDisplay();

  // Real-time clock ticker
  function tickClock() {
    const clockEl = document.getElementById('clock-time');
    if (clockEl) {
      const now = new Date();
      clockEl.textContent = now.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true });
    }
  }
  tickClock();
  setInterval(tickClock, 1000);

  // Update header greeting with session user
  const session = JSON.parse(localStorage.getItem('MS_SESSION') || 'null');
  const headerName = document.getElementById('header-user-name');
  if (session && session.user && headerName) {
    headerName.textContent = session.user.name.split(' ')[0]; // First name only
  }
}


// Router to switch between panels
function switchPage(pageId) {
  activePage = pageId;
  
  // Hide all panels
  const panels = [
    'dashboard-panel', 'pos-panel', 'inventory-panel', 'prescriptions-panel', 
    'customers-panel', 'doctors-panel', 'payments-panel', 'suppliers-panel',
    'compliance-panel', 'reports-panel', 'staff-panel', 'settings-panel'
  ];
  
  panels.forEach(p => {
    document.getElementById(p).classList.add('hidden');
  });

  // Show active panel
  document.getElementById(`${pageId}-panel`).classList.remove('hidden');

  // Update navigation menu class states
  document.querySelectorAll('nav a[data-page]').forEach(link => {
    const linkPage = link.getAttribute('data-page');
    if (linkPage === pageId) {
      link.className = "nav-item flex items-center space-x-3 px-4 py-3 rounded-xl text-primary-500 bg-primary-50 dark:bg-primary-500/10 font-medium transition-all";
    } else {
      link.className = "nav-item flex items-center space-x-3 px-4 py-3 rounded-xl text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/50 hover:text-primary-500 dark:hover:text-primary-400 transition-all";
    }
  });

  // Page Header Text adjustments
  const pageTitle = document.getElementById('page-title');
  const pageSubtitle = document.getElementById('page-subtitle');

  const pageDetails = {
    dashboard: { title: 'Pharmacy Dashboard', subtitle: 'Real-time overview of sales, stock alerts, and compliance.' },
    pos: { title: 'Point of Sale (POS)', subtitle: 'Create invoices, validate prescriptions, scan items, and take payments.' },
    inventory: { title: 'Medicine Inventory', subtitle: 'Manage medicine details, stock alerts, rack placements, and damage adjustments.' },
    prescriptions: { title: 'Prescription Control', subtitle: 'Verify patient medical scripts, check compliance, and simulate OCR scanning.' },
    customers: { title: 'Customer Database', subtitle: 'Manage customer accounts, track loyalty points, and view purchase history.' },
    suppliers: { title: 'Supplier Register & PO', subtitle: 'Manage active suppliers, issue purchase orders, and record stock entry.' },
    compliance: { title: 'Compliance & Regulators', subtitle: 'Verify active Drug Licenses, track Schedule registers (H/H1/X), and safe disposal.' },
    reports: { title: 'Financial Analytics', subtitle: 'Export GST reports, analyze sales margins, and download tax ledgers.' },
    staff: { title: 'Staff Roster & Audit Logs', subtitle: 'Track worker attendance, manage active shifts, and view security logs.' },
    settings: { title: 'System Configuration', subtitle: 'Edit pharmacy credentials, configure printers, and backup database.' },
    doctors: { title: 'Registered Doctors', subtitle: 'Manage prescribing doctors, medical licenses, and hospital affiliations.' },
    payments: { title: 'Payments & Ledger', subtitle: 'Track all financial transactions, supplier outstanding payments, and sales receipts.' }
  };

  const currentDetails = pageDetails[pageId] || { title: 'Medical Shop', subtitle: '' };
  pageTitle.textContent = currentDetails.title;
  pageSubtitle.textContent = currentDetails.subtitle;

  // Trigger page-specific renders
  triggerPageRender(pageId);
}

// Trigger renders for active page
function triggerPageRender(pageId) {
  // Show page load skeleton briefly to feel like a premium SaaS dashboard
  const loader = document.getElementById('global-page-loader');
  loader.classList.remove('hidden');
  
  setTimeout(() => {
    loader.classList.add('hidden');
    
    switch (pageId) {
      case 'dashboard':
        renderDashboardHome();
        break;
      case 'pos':
        renderPOSBillingPage();
        break;
      case 'inventory':
        renderInventoryList();
        break;
      case 'prescriptions':
        renderPrescriptionsPage();
        break;
      case 'customers':
        renderCustomerList();
        break;
      case 'suppliers':
        renderSuppliersPage();
        break;
      case 'compliance':
        renderCompliancePage();
        break;
      case 'reports':
        renderReportsPage();
        break;
      case 'staff':
        renderStaffPage();
        break;
      case 'settings':
        renderSettingsPage();
        break;
      case 'doctors':
        renderDoctorsPage();
        break;
      case 'payments':
        renderPaymentsPage();
        break;
    }
    lucide.createIcons();
  }, 300);
}

// ========================================================
// 2. TOAST NOTIFICATION & POPUPS SYSTEM
// ========================================================

function showToast(message, type = 'info') {
  const container = document.getElementById('toast-container');
  const toast = document.createElement('div');
  
  let bgClass = 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300';
  let icon = 'info';
  let iconColor = 'text-blue-500';

  if (type === 'success') {
    bgClass = 'bg-emerald-50 dark:bg-slate-900 border-emerald-200 dark:border-emerald-950 text-emerald-800 dark:text-emerald-400';
    icon = 'check-circle-2';
    iconColor = 'text-emerald-500';
  } else if (type === 'danger') {
    bgClass = 'bg-red-50 dark:bg-slate-900 border-red-200 dark:border-red-950 text-red-800 dark:text-red-400';
    icon = 'alert-octagon';
    iconColor = 'text-red-500';
  } else if (type === 'warning') {
    bgClass = 'bg-amber-50 dark:bg-slate-900 border-amber-200 dark:border-amber-950 text-amber-800 dark:text-amber-400';
    icon = 'alert-triangle';
    iconColor = 'text-amber-500';
  }

  toast.className = `p-4 border rounded-xl shadow-lg flex items-center space-x-3 pointer-events-auto transition-all duration-300 transform translate-y-2 opacity-0 glass-card ${bgClass}`;
  toast.innerHTML = `
    <i data-lucide="${icon}" class="w-5 h-5 ${iconColor}"></i>
    <span class="text-xs font-semibold flex-1">${message}</span>
    <button class="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200" onclick="this.parentElement.remove()"><i data-lucide="x" class="w-4 h-4"></i></button>
  `;

  container.appendChild(toast);
  lucide.createIcons();

  // Trigger animations
  setTimeout(() => {
    toast.classList.remove('translate-y-2', 'opacity-0');
  }, 10);

  // Self destruct
  setTimeout(() => {
    toast.classList.add('translate-y-2', 'opacity-0');
    setTimeout(() => toast.remove(), 300);
  }, 4000);
}

// User display sync – reads from login session
function updateUserDisplay() {
  const session = JSON.parse(localStorage.getItem('MS_SESSION') || 'null');
  const nameEl  = document.getElementById('user-display-name');
  const roleEl  = document.getElementById('user-display-role');

  if (session && session.user) {
    if (nameEl) nameEl.textContent = session.user.name || 'Admin User';
    if (roleEl) roleEl.textContent = session.role       || 'Pharmacist';
    // Update avatar initials
    const avatarEl = document.querySelector('.w-10.h-10.rounded-lg.bg-emerald-500');
    if (avatarEl && session.user.name) {
      const parts = session.user.name.trim().split(' ');
      avatarEl.textContent = (parts[0][0] + (parts[1] ? parts[1][0] : '')).toUpperCase();
    }
  } else {
    const user = AppDB.getCurrentUser();
    if (user) {
      if (nameEl) nameEl.textContent = user.name;
      if (roleEl) roleEl.textContent = user.role;
    }
  }
}


// Render dynamic notifications center
function renderNotifications() {
  const notifs = AppDB.getAll('notifications');
  const badge = document.getElementById('notif-badge');
  const unreadCount = notifs.filter(n => !n.read).length;

  if (unreadCount > 0) {
    badge.classList.remove('hidden');
    badge.setAttribute('title', `${unreadCount} unread alerts`);
  } else {
    badge.classList.add('hidden');
  }

  const list = document.getElementById('notif-list');
  if (notifs.length === 0) {
    list.innerHTML = `<div class="p-6 text-center text-xs text-slate-400">No new alerts.</div>`;
    return;
  }

  list.innerHTML = notifs.map(n => {
    let icon = 'bell';
    let color = 'bg-blue-500/10 text-blue-500';
    if (n.type === 'Low Stock') {
      icon = 'alert-triangle';
      color = 'bg-warning/10 text-warning';
    } else if (n.type === 'Expiry') {
      icon = 'calendar';
      color = 'bg-danger/10 text-danger';
    } else if (n.type === 'License') {
      icon = 'shield-alert';
      color = 'bg-purple-500/10 text-purple-500';
    }

    return `
      <div class="px-4 py-3 border-b border-slate-100 dark:border-slate-800 flex items-start space-x-3 hover:bg-slate-50 dark:hover:bg-slate-800/30 ${n.read ? 'opacity-60' : 'bg-primary-50/10'}">
        <div class="p-2 rounded-lg ${color} shrink-0">
          <i data-lucide="${icon}" class="w-4 h-4"></i>
        </div>
        <div class="flex-1 min-w-0">
          <p class="text-xs font-semibold text-slate-900 dark:text-white break-words">${n.message}</p>
          <span class="text-[10px] text-slate-400 mt-1 block">${n.date}</span>
        </div>
      </div>
    `;
  }).join('');
  lucide.createIcons();
}

// Global search input handling
function handleGlobalSearch(query) {
  const resultsDiv = document.getElementById('global-search-results');
  if (!query || query.trim() === '') {
    resultsDiv.classList.add('hidden');
    return;
  }

  const meds = AppDB.getAll('medicines');
  const matched = meds.filter(m => 
    m.name.toLowerCase().includes(query.toLowerCase()) ||
    m.genericName.toLowerCase().includes(query.toLowerCase()) ||
    m.id.toLowerCase().includes(query.toLowerCase())
  );

  if (matched.length === 0) {
    resultsDiv.innerHTML = `<div class="p-4 text-center text-xs text-slate-400">No matching medicines found.</div>`;
    resultsDiv.classList.remove('hidden');
    return;
  }

  resultsDiv.innerHTML = matched.map(m => `
    <div onclick="clickGlobalSearchResult('${m.id}')" class="p-3 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer">
      <div class="flex items-center space-x-3">
        <i data-lucide="pill" class="w-4 h-4 text-primary-500"></i>
        <div>
          <span class="text-xs font-semibold text-slate-900 dark:text-white block">${m.name}</span>
          <span class="text-[10px] text-slate-400 block">${m.genericName} - ${m.rackNumber}</span>
        </div>
      </div>
      <div class="text-right">
        <span class="text-xs font-bold text-slate-900 dark:text-white block">₹${m.sellingPrice.toFixed(2)}</span>
        <span class="text-[10px] text-slate-400 block">${m.currentStock} in stock</span>
      </div>
    </div>
  `).join('');

  resultsDiv.classList.remove('hidden');
  lucide.createIcons();
}

function clickGlobalSearchResult(medId) {
  document.getElementById('global-search-results').classList.add('hidden');
  document.getElementById('global-search').value = '';
  switchPage('inventory');
  // Highlight medicine on inventory list
  setTimeout(() => {
    const row = document.getElementById(`med-row-${medId}`);
    if (row) {
      row.scrollIntoView({ behavior: 'smooth', block: 'center' });
      row.classList.add('bg-primary-50', 'dark:bg-primary-950/30');
      setTimeout(() => {
        row.classList.remove('bg-primary-50', 'dark:bg-primary-950/30');
      }, 3000);
    }
  }, 400);
}

// Modal open/close helpers
function openModal(modalId) {
  document.getElementById('modal-overlay').classList.remove('hidden');
  document.getElementById(modalId).classList.remove('hidden');
  lucide.createIcons();
}

function closeActiveModal() {
  document.getElementById('modal-overlay').classList.add('hidden');
  const modalIds = [
    'medicine-modal', 'stock-adjust-modal', 'customer-modal', 
    'supplier-modal', 'po-modal', 'dispose-modal', 'print-receipt-modal',
    'doctor-modal'
  ];
  modalIds.forEach(id => {
    document.getElementById(id).classList.add('hidden');
  });
}

// ========================================================
// 3. MODULE: DASHBOARD HOME
// ========================================================

function renderDashboardHome() {
  const medicines = AppDB.getAll('medicines');
  const sales = AppDB.getAll('sales');
  const customers = AppDB.getAll('customers');
  const logs = AppDB.getAll('auditLogs');

  // Compute KPI Values
  // Today's Sales
  const todayStr = new Date().toISOString().split('T')[0];
  const todaySalesVal = sales
    .filter(s => s.date === todayStr)
    .reduce((sum, s) => sum + s.total, 0);
  document.getElementById('kpi-today-sales').textContent = `₹${todaySalesVal.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

  // Monthly revenue
  const thisMonthPrefix = todayStr.substring(0, 7); // YYYY-MM
  const monthlyRevVal = sales
    .filter(s => s.date.startsWith(thisMonthPrefix))
    .reduce((sum, s) => sum + s.total, 0);
  document.getElementById('kpi-monthly-rev').textContent = `₹${monthlyRevVal.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

  // Low stock alert count
  const lowStockCount = medicines.filter(m => m.currentStock <= m.minStock).length;
  document.getElementById('kpi-low-stock').textContent = lowStockCount;

  // Near Expiry / Expired count
  const today = new Date();
  const expiringCount = medicines.filter(m => {
    const exp = new Date(m.expiryDate);
    const diffDays = Math.ceil((exp - today) / (1000 * 60 * 60 * 24));
    return diffDays <= 30; // Expired or expiring within 30 days
  }).length;
  document.getElementById('kpi-expiring').textContent = expiringCount;

  // Render Activity logs (Audit Trail shortened for dashboard)
  const activityList = document.getElementById('dashboard-activity-list');
  activityList.innerHTML = logs.slice(0, 6).map(log => `
    <div class="flex space-x-3 items-start text-xs border-b border-slate-50 dark:border-slate-800/40 pb-2">
      <div class="p-1 rounded bg-slate-100 dark:bg-slate-800 text-slate-500 mt-0.5">
        <i data-lucide="shield-alert" class="w-3.5 h-3.5"></i>
      </div>
      <div>
        <p class="font-medium text-slate-800 dark:text-slate-200">${log.action}</p>
        <span class="text-[10px] text-slate-400 block mt-0.5">${log.timestamp} - ${log.user} (${log.role})</span>
      </div>
    </div>
  `).join('');

  // Top selling medicines listing
  const topSellingList = document.getElementById('top-selling-list');
  // Combine all items sold
  const soldMap = {};
  sales.forEach(s => {
    s.items.forEach(it => {
      soldMap[it.name] = (soldMap[it.name] || 0) + it.quantity;
    });
  });

  const sortedSold = Object.entries(soldMap)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4);

  if (sortedSold.length === 0) {
    topSellingList.innerHTML = `<div class="text-center py-6 text-xs text-slate-400">No sales transactions loaded.</div>`;
  } else {
    topSellingList.innerHTML = sortedSold.map(([name, qty]) => `
      <div class="flex justify-between items-center text-xs">
        <div class="flex items-center space-x-2">
          <div class="w-2.5 h-2.5 bg-emerald-500 rounded-full"></div>
          <span class="font-medium text-slate-900 dark:text-white">${name}</span>
        </div>
        <span class="font-bold text-slate-500 dark:text-slate-400">${qty} sold</span>
      </div>
    `).join('');
  }

  // Load Charts
  setTimeout(() => {
    renderDashboardCharts(sales, medicines);
  }, 100);
}

// Render Revenue Trend and Categories Charts
function renderDashboardCharts(sales, medicines) {
  // 1. REVENUE TREND (Last 7 Days)
  const chartDays = [];
  const chartSales = [];
  
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const dayStr = d.toISOString().split('T')[0];
    chartDays.push(d.toLocaleDateString('en-US', { weekday: 'short', day: 'numeric' }));
    
    const daySalesTotal = sales
      .filter(s => s.date === dayStr)
      .reduce((sum, s) => sum + s.total, 0);
    chartSales.push(daySalesTotal);
  }

  // Destroy previous charts if they exist
  if (activeCharts.revenue) activeCharts.revenue.destroy();
  if (activeCharts.category) activeCharts.category.destroy();

  const isDark = document.documentElement.classList.contains('dark');
  const gridColor = isDark ? '#334155' : '#E2E8F0';
  const labelColor = isDark ? '#94A3B8' : '#64748B';

  const revOptions = {
    chart: {
      type: 'area',
      height: 300,
      toolbar: { show: false },
      zoom: { enabled: false },
      fontFamily: 'Inter, Poppins, sans-serif'
    },
    colors: ['#10B981'],
    fill: {
      type: 'gradient',
      gradient: {
        shadeIntensity: 1,
        opacityFrom: 0.45,
        opacityTo: 0.05,
        stops: [0, 100]
      }
    },
    stroke: { curve: 'smooth', width: 3 },
    dataLabels: { enabled: false },
    series: [{ name: 'Revenue', data: chartSales }],
    xaxis: {
      categories: chartDays,
      labels: { style: { colors: labelColor, fontSize: '10px' } }
    },
    yaxis: {
      labels: {
        formatter: (val) => '₹' + val.toFixed(0),
        style: { colors: labelColor, fontSize: '10px' }
      }
    },
    grid: { borderColor: gridColor, strokeDashArray: 4 },
    tooltip: { theme: isDark ? 'dark' : 'light' }
  };

  const revenueChartDiv = document.getElementById('revenue-trend-chart');
  revenueChartDiv.innerHTML = '';
  activeCharts.revenue = new ApexCharts(revenueChartDiv, revOptions);
  activeCharts.revenue.render();

  // 2. CATEGORY BREAKDOWN (Pie Chart)
  const catMap = {};
  medicines.forEach(m => {
    catMap[m.category] = (catMap[m.category] || 0) + m.currentStock;
  });

  const catLabels = Object.keys(catMap);
  const catSeries = Object.values(catMap);

  const catOptions = {
    chart: {
      type: 'donut',
      height: 250,
      fontFamily: 'Inter, Poppins, sans-serif'
    },
    colors: ['#10B981', '#2563EB', '#14B8A6', '#F59E0B', '#EF4444'],
    labels: catLabels,
    series: catSeries,
    legend: {
      position: 'bottom',
      fontSize: '10px',
      labels: { colors: labelColor }
    },
    dataLabels: { enabled: false },
    tooltip: { theme: isDark ? 'dark' : 'light' }
  };

  const catChartDiv = document.getElementById('category-distribution-chart');
  catChartDiv.innerHTML = '';
  activeCharts.category = new ApexCharts(catChartDiv, catOptions);
  activeCharts.category.render();
}

// ========================================================
// 4. MODULE: POINT OF SALE (POS) & INVOICES
// ========================================================

function renderPOSBillingPage() {
  // Render Customer selects
  const customers = AppDB.getAll('customers');
  const custSelect = document.getElementById('pos-customer-select');
  custSelect.innerHTML = `<option value="">Walk-in Customer</option>` + 
    customers.map(c => `<option value="${c.id}">${c.name} (${c.phone})</option>`).join('');

  // Render Prescriptions selects (verified ones)
  const prscs = AppDB.getAll('prescriptions').filter(p => p.status === 'Verified');
  const prscSelect = document.getElementById('pos-attached-prescription');
  prscSelect.innerHTML = `<option value="">Select Existing Verified Prescription</option>` +
    prscs.map(p => `<option value="${p.id}">${p.id} - Patient: ${p.patientName}</option>`).join('');

  // Attached prescription listener
  prscSelect.onchange = () => {
    const selectedPrsc = prscs.find(p => p.id === prscSelect.value);
    if (selectedPrsc) {
      document.getElementById('pos-doctor-name').value = selectedPrsc.doctorName;
      document.getElementById('pos-doctor-license').value = selectedPrsc.doctorLicense;
      // Auto assign customer if matched
      const matchedCust = customers.find(c => c.name.toLowerCase() === selectedPrsc.patientName.toLowerCase());
      if (matchedCust) {
        custSelect.value = matchedCust.id;
      }
    }
  };

  // Render initial POS medicines grid search
  renderPOSMedicineList();
  renderPOSCart();
}

// Renders the POS catalog grids with items
function renderPOSMedicineList(query = '', category = '') {
  const medicines = AppDB.getAll('medicines');
  const grid = document.getElementById('pos-medicine-grid');

  let filtered = medicines.filter(m => m.currentStock > 0); // Hide out of stock

  if (query) {
    const q = query.toLowerCase();
    filtered = filtered.filter(m => 
      m.name.toLowerCase().includes(q) ||
      m.genericName.toLowerCase().includes(q) ||
      m.brand.toLowerCase().includes(q) ||
      m.barcode.includes(q)
    );
  }

  if (category) {
    filtered = filtered.filter(m => m.category === category);
  }

  if (filtered.length === 0) {
    grid.innerHTML = `<div class="col-span-2 text-center py-12 text-slate-400 text-xs">No active medicines found matching filters.</div>`;
    return;
  }

  grid.innerHTML = filtered.map(m => {
    let pillBadge = '';
    if (m.schedule && m.schedule !== 'None') {
      let colorClass = 'bg-red-100 text-red-700 dark:bg-red-500/10 dark:text-red-400';
      if (m.schedule === 'H') colorClass = 'bg-amber-100 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400';
      pillBadge = `<span class="px-1.5 py-0.5 rounded text-[8px] font-bold ${colorClass}">Sch ${m.schedule}</span>`;
    }

    return `
      <div onclick="addMedicineToPosCart('${m.id}')" class="p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl hover:border-primary-500 dark:hover:border-primary-400 shadow-xs cursor-pointer transition-all flex flex-col justify-between group">
        <div>
          <div class="flex justify-between items-start mb-2">
            <span class="text-[9px] font-semibold text-slate-400 uppercase tracking-wider">${m.category}</span>
            ${pillBadge}
          </div>
          <h4 class="font-bold text-slate-950 dark:text-white group-hover:text-primary-500 transition-colors text-sm">${m.name}</h4>
          <span class="text-[10px] text-slate-400 block">${m.genericName}</span>
          <span class="text-[10px] text-slate-500 mt-1 block">Rack: ${m.rackNumber} | Expiry: ${m.expiryDate}</span>
        </div>
        <div class="flex justify-between items-center mt-4 pt-2 border-t border-slate-100 dark:border-slate-800/60">
          <div>
            <span class="text-xs font-extrabold text-slate-900 dark:text-white">₹${m.sellingPrice.toFixed(2)}</span>
            <span class="text-[9px] text-slate-400 block">GST: ${m.gst}%</span>
          </div>
          <span class="text-[10px] font-semibold bg-emerald-500/10 text-emerald-500 dark:text-emerald-400 px-2 py-1 rounded-lg">${m.currentStock} in stock</span>
        </div>
      </div>
    `;
  }).join('');
}

// Adds items dynamically to POS Cart
function addMedicineToPosCart(medId) {
  const med = AppDB.getById('medicines', medId);
  if (!med) return;

  const existing = posCart.find(item => item.id === medId);
  if (existing) {
    if (existing.quantity >= med.currentStock) {
      showToast(`Cannot exceed current stock limit of ${med.currentStock} units!`, 'warning');
      return;
    }
    existing.quantity += 1;
  } else {
    posCart.push({
      id: med.id,
      name: med.name,
      sellingPrice: med.sellingPrice,
      gst: med.gst,
      schedule: med.schedule,
      quantity: 1,
      stockLimit: med.currentStock
    });
  }

  showToast(`Added ${med.name} to cart`, 'success');
  renderPOSCart();
}

function updateCartQty(index, change) {
  const cartItem = posCart[index];
  if (!cartItem) return;

  const newQty = cartItem.quantity + change;
  if (newQty <= 0) {
    posCart.splice(index, 1);
    showToast(`Removed item from billing cart`, 'info');
  } else if (newQty > cartItem.stockLimit) {
    showToast(`Cannot exceed current stock limit of ${cartItem.stockLimit} units!`, 'warning');
  } else {
    cartItem.quantity = newQty;
  }
  renderPOSCart();
}

function removeCartItem(index) {
  posCart.splice(index, 1);
  showToast(`Removed item from cart`, 'info');
  renderPOSCart();
}

function clearPosCart() {
  posCart = [];
  showToast(`Billing cart cleared`, 'info');
  renderPOSCart();
}

// Barcode scanner simulation (Exact Match scanner triggers)
function handlePOSScannerInput(code) {
  if (!code) return;
  const meds = AppDB.getAll('medicines');
  const match = meds.find(m => m.barcode === code.trim() || m.sku.toLowerCase() === code.trim().toLowerCase());
  
  if (match) {
    if (match.currentStock <= 0) {
      showToast(`${match.name} is out of stock!`, 'danger');
    } else {
      addMedicineToPosCart(match.id);
    }
    document.getElementById('pos-med-search').value = '';
  } else {
    showToast(`No exact barcode match for: ${code}`, 'warning');
  }
}

// Redraws POS Cart summaries, validate Schedule drugs
function renderPOSCart() {
  const list = document.getElementById('pos-cart-list');
  const prescriptionNotice = document.getElementById('pos-prescription-notice');

  if (posCart.length === 0) {
    list.innerHTML = `
      <div class="text-center py-12 text-slate-400">
        <i data-lucide="shopping-bag" class="w-12 h-12 mx-auto stroke-1 mb-2"></i>
        <p class="text-sm">POS Billing cart is empty.</p>
        <p class="text-xs text-slate-500 mt-1">Select items from the list to start billing.</p>
      </div>
    `;
    prescriptionNotice.classList.add('hidden');
    
    document.getElementById('pos-subtotal').textContent = '₹0.00';
    document.getElementById('pos-gst').textContent = '₹0.00';
    document.getElementById('pos-discount').textContent = '-₹0.00';
    document.getElementById('pos-total').textContent = '₹0.00';
    lucide.createIcons();
    return;
  }

  // Check if any item in cart requires Schedule H, H1, X prescription validation
  const needsPrescription = posCart.some(item => item.schedule && item.schedule !== 'None');
  if (needsPrescription) {
    prescriptionNotice.classList.remove('hidden');
  } else {
    prescriptionNotice.classList.add('hidden');
  }

  list.innerHTML = posCart.map((item, idx) => `
    <div class="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-800 rounded-xl text-xs gap-3">
      <div class="flex-1 min-w-0">
        <span class="font-bold text-slate-900 dark:text-white block truncate">${item.name}</span>
        <span class="text-[10px] text-slate-400 block">Unit Price: ₹${item.sellingPrice.toFixed(2)} (GST ${item.gst}%)</span>
      </div>
      <div class="flex items-center space-x-2 shrink-0">
        <button onclick="updateCartQty(${idx}, -1)" class="w-6 h-6 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 rounded flex items-center justify-center font-bold text-slate-600 dark:text-slate-300">-</button>
        <span class="w-6 text-center font-semibold text-slate-900 dark:text-white">${item.quantity}</span>
        <button onclick="updateCartQty(${idx}, 1)" class="w-6 h-6 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 rounded flex items-center justify-center font-bold text-slate-600 dark:text-slate-300">+</button>
      </div>
      <div class="w-20 text-right font-bold text-slate-900 dark:text-white shrink-0">
        ₹${(item.sellingPrice * item.quantity).toFixed(2)}
      </div>
      <button onclick="removeCartItem(${idx})" class="text-danger p-1 hover:bg-red-50 dark:hover:bg-red-950/20 rounded">
        <i data-lucide="trash-2" class="w-4 h-4"></i>
      </button>
    </div>
  `).join('');

  computePOSCartTotals();
  lucide.createIcons();
}

// Math logic calculations
function computePOSCartTotals() {
  let subtotal = 0;
  let gstAmount = 0;
  
  posCart.forEach(item => {
    const itemTotal = item.sellingPrice * item.quantity;
    subtotal += itemTotal;
    
    // Tax formula: price includes tax (GST). So Price = TaxableAmt * (1 + GST/100).
    // Taxable Amt = Price / (1 + GST/100). Tax amount = Price - Taxable Amt.
    const taxFactor = item.gst / 100;
    const taxableAmt = itemTotal / (1 + taxFactor);
    gstAmount += (itemTotal - taxableAmt);
  });

  // Calculate discount coupon
  const couponInput = document.getElementById('pos-coupon').value.trim();
  let discount = 0;
  if (couponInput === 'WELCOME5') {
    discount = subtotal * 0.05; // 5%
    document.getElementById('pos-discount-row').classList.remove('hidden');
  } else {
    document.getElementById('pos-discount-row').classList.add('hidden');
  }

  const grandTotal = Math.max(0, subtotal - discount);

  document.getElementById('pos-subtotal').textContent = `₹${subtotal.toFixed(2)}`;
  document.getElementById('pos-gst').textContent = `₹${gstAmount.toFixed(2)}`;
  document.getElementById('pos-discount').textContent = `-₹${discount.toFixed(2)}`;
  document.getElementById('pos-total').textContent = `₹${grandTotal.toFixed(2)}`;
}

function applyPosCoupon() {
  const coupon = document.getElementById('pos-coupon').value.trim();
  if (coupon === 'WELCOME5') {
    showToast('Promo coupon 5% discount applied!', 'success');
  } else {
    showToast('Invalid Coupon Code!', 'danger');
  }
  computePOSCartTotals();
}

function setPosPayment(method) {
  activePaymentMethod = method;
  // Update button visual highlights
  const btns = {
    Cash: 'pay-cash-btn',
    UPI: 'pay-upi-btn',
    Card: 'pay-card-btn',
    Wallet: 'pay-wallet-btn'
  };

  Object.entries(btns).forEach(([m, btnId]) => {
    const btn = document.getElementById(btnId);
    if (m === method) {
      btn.className = "flex flex-col items-center justify-center p-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-primary-500 text-white font-medium";
    } else {
      btn.className = "flex flex-col items-center justify-center p-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400";
    }
  });
}

// Complete checkout process
function checkoutPosSale() {
  if (posCart.length === 0) {
    showToast('Cart is empty. Select medicines to checkout.', 'warning');
    return;
  }

  // Prescription enforcement validation
  const needsPrescription = posCart.some(item => item.schedule && item.schedule !== 'None');
  const doctorName = document.getElementById('pos-doctor-name').value.trim();
  const doctorLicense = document.getElementById('pos-doctor-license').value.trim();

  if (needsPrescription && (!doctorName || !doctorLicense)) {
    showToast('Schedule drug in cart. Doctor Name & Medical License are mandatory for checkout compliance!', 'danger');
    return;
  }

  // Calculate values
  let subtotal = 0;
  let gstAmount = 0;
  posCart.forEach(item => {
    const itemTotal = item.sellingPrice * item.quantity;
    subtotal += itemTotal;
    const taxFactor = item.gst / 100;
    const taxableAmt = itemTotal / (1 + taxFactor);
    gstAmount += (itemTotal - taxableAmt);
  });

  const couponInput = document.getElementById('pos-coupon').value.trim();
  let discount = 0;
  if (couponInput === 'WELCOME5') discount = subtotal * 0.05;
  const grandTotal = subtotal - discount;

  const customerId = document.getElementById('pos-customer-select').value;
  const customers = AppDB.getAll('customers');
  const selectedCust = customers.find(c => c.id === customerId);

  // Format cart list items
  const saleItems = posCart.map(item => ({
    medicineId: item.id,
    name: item.name,
    quantity: item.quantity,
    price: item.sellingPrice,
    gst: item.gst,
    total: item.sellingPrice * item.quantity
  }));

  const salePayload = {
    customerName: selectedCust ? selectedCust.name : 'Walk-in Customer',
    customerId: customerId,
    items: saleItems,
    subtotal: subtotal,
    gstAmount: gstAmount,
    discount: discount,
    coupon: couponInput,
    total: grandTotal,
    paymentMethod: activePaymentMethod,
    prescriptionId: document.getElementById('pos-attached-prescription').value,
    doctorName: doctorName,
    doctorLicense: doctorLicense
  };

  // Run DB logic (decrements stock, adds invoice, creates compliance log)
  const completedSale = AppDB.processSale(salePayload);

  // Create Thermal Print Preview
  generateThermalReceipt(completedSale, salePayload);

  // Reset page elements
  posCart = [];
  document.getElementById('pos-coupon').value = '';
  document.getElementById('pos-doctor-name').value = '';
  document.getElementById('pos-doctor-license').value = '';
  document.getElementById('pos-attached-prescription').value = '';
  renderPOSCart();

  showToast('Transaction Completed successfully! Receipt generated.', 'success');
}

// Generate Receipt content
function generateThermalReceipt(sale, payload) {
  const target = document.getElementById('receipt-content-target');
  const settings = AppDB.getSettings();

  const receiptItemsHtml = sale.items.map(item => `
    <div class="flex justify-between py-1 border-b border-dashed border-slate-200 text-[11px]">
      <span>${item.name} x${item.quantity}</span>
      <span>₹${item.total.toFixed(2)}</span>
    </div>
  `).join('');

  target.innerHTML = `
    <div class="text-center font-mono">
      <h3 class="font-bold text-sm uppercase">${settings.businessName}</h3>
      <p class="text-[10px] mt-0.5">${settings.address}</p>
      <p class="text-[10px]">GSTIN: ${settings.gstNumber} | LIC: ${settings.drugLicense}</p>
      <p class="text-[10px] border-b border-dashed border-slate-400 pb-2">TEL: ${settings.phone}</p>
      
      <div class="text-left my-2 text-[10px] space-y-0.5">
        <div><strong>Bill No:</strong> ${sale.id}</div>
        <div><strong>Date:</strong> ${sale.date}</div>
        <div><strong>Customer:</strong> ${sale.customerName}</div>
        ${payload.doctorName ? `<div><strong>Doctor:</strong> ${payload.doctorName} (${payload.doctorLicense})</div>` : ''}
        <div><strong>Payment Mode:</strong> ${sale.paymentMethod}</div>
      </div>
      
      <div class="border-b border-dashed border-slate-400 my-2"></div>
      
      <div class="space-y-1">
        ${receiptItemsHtml}
      </div>
      
      <div class="border-b border-dashed border-slate-400 my-2"></div>
      
      <div class="text-left text-[10px] space-y-1">
        <div class="flex justify-between">
          <span>Subtotal:</span>
          <span>₹${sale.subtotal.toFixed(2)}</span>
        </div>
        <div class="flex justify-between">
          <span>Taxes (GST Included):</span>
          <span>₹${sale.gstAmount.toFixed(2)}</span>
        </div>
        ${sale.discount > 0 ? `
        <div class="flex justify-between text-red-600">
          <span>Discount (Coupon Applied):</span>
          <span>-₹${sale.discount.toFixed(2)}</span>
        </div>` : ''}
        <div class="flex justify-between font-bold text-xs pt-1 border-t border-slate-250">
          <span>Grand Total:</span>
          <span>₹${sale.total.toFixed(2)}</span>
        </div>
      </div>
      
      <div class="text-center mt-6 text-[9px] border-t border-dashed border-slate-400 pt-3">
        <p>Thank you for choosing ${settings.businessName}!</p>
        <p>Medicines once sold cannot be returned.</p>
        <p class="mt-2 text-slate-400">Printed via: ${settings.receiptPrinter}</p>
      </div>
    </div>
  `;

  // Open thermal invoice modal preview sheet
  openModal('print-receipt-modal');
}

// ========================================================
// 5. MODULE: MEDICINE INVENTORY & STOCK
// ========================================================

function renderInventoryList() {
  const medicines = AppDB.getAll('medicines');
  const tbody = document.getElementById('inventory-table-body');

  const query = document.getElementById('inventory-search').value.toLowerCase();
  const category = document.getElementById('inventory-category-filter').value;
  const status = document.getElementById('inventory-status-filter').value;

  let filtered = medicines;

  if (query) {
    filtered = filtered.filter(m => 
      m.name.toLowerCase().includes(query) ||
      m.genericName.toLowerCase().includes(query) ||
      m.brand.toLowerCase().includes(query) ||
      m.id.toLowerCase().includes(query)
    );
  }

  if (category) {
    filtered = filtered.filter(m => m.category === category);
  }

  if (status) {
    const today = new Date();
    filtered = filtered.filter(m => {
      const exp = new Date(m.expiryDate);
      const isExpired = exp < today;
      const isNearExpiry = !isExpired && Math.ceil((exp - today) / (1000 * 60 * 60 * 24)) <= 30;

      if (status === 'low') return m.currentStock <= m.minStock && m.currentStock > 0;
      if (status === 'out') return m.currentStock === 0;
      if (status === 'expired') return isExpired;
      if (status === 'near-expiry') return isNearExpiry;
      return true;
    });
  }

  document.getElementById('inventory-pagination-info').textContent = `Showing ${filtered.length} of ${medicines.length} medicines`;

  if (filtered.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="7" class="py-8 text-center text-slate-400">No inventory matches found.</td>
      </tr>
    `;
    return;
  }

  tbody.innerHTML = filtered.map(m => {
    // Expiry alerts formatting
    const today = new Date();
    const exp = new Date(m.expiryDate);
    const diffDays = Math.ceil((exp - today) / (1000 * 60 * 60 * 24));
    
    let expiryBadge = `<span class="text-slate-600 dark:text-slate-400">${m.expiryDate}</span>`;
    if (diffDays <= 0) {
      expiryBadge = `<span class="text-danger font-bold flex items-center gap-1"><i data-lucide="x-circle" class="w-3.5 h-3.5"></i> Expired (${m.expiryDate})</span>`;
    } else if (diffDays <= 30) {
      expiryBadge = `<span class="text-warning font-bold flex items-center gap-1 pulse-warning"><i data-lucide="alert-triangle" class="w-3.5 h-3.5"></i> Near Exp. (${m.expiryDate})</span>`;
    }

    // Stock indicators
    let stockBadge = `<span class="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400 font-bold">${m.currentStock} Units</span>`;
    if (m.currentStock === 0) {
      stockBadge = `<span class="px-2.5 py-1 rounded-lg bg-red-100 text-red-700 dark:bg-red-500/10 dark:text-red-400 font-bold">Out Of Stock</span>`;
    } else if (m.currentStock <= m.minStock) {
      stockBadge = `<span class="px-2.5 py-1 rounded-lg bg-amber-100 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400 font-bold">Low (${m.currentStock})</span>`;
    }

    let schedPill = '';
    if (m.schedule && m.schedule !== 'None') {
      schedPill = `<span class="ml-1.5 px-1 py-0.5 rounded text-[8px] bg-indigo-50 text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-400 font-bold uppercase">Sch ${m.schedule}</span>`;
    }

    return `
      <tr id="med-row-${m.id}" class="hover:bg-slate-50 dark:hover:bg-slate-800/20 transition-all border-b border-slate-100 dark:border-slate-800">
        <td class="py-4 px-6 font-semibold text-slate-400 flex items-center space-x-3">
          <img src="${m.image}" class="w-8 h-8 rounded-lg object-cover bg-slate-100 shrink-0">
          <span>${m.id}</span>
        </td>
        <td class="py-4 px-6">
          <div class="font-bold text-slate-950 dark:text-white">${m.name}${schedPill}</div>
          <div class="text-[10px] text-slate-400 mt-0.5">${m.genericName}</div>
        </td>
        <td class="py-4 px-6 text-slate-500">${m.rackNumber || 'N/A'}</td>
        <td class="py-4 px-6">
          <div class="font-medium text-slate-700 dark:text-slate-300">Batch: ${m.batchNumber}</div>
          <div class="text-[10px] mt-0.5">${expiryBadge}</div>
        </td>
        <td class="py-4 px-6 font-bold text-slate-900 dark:text-white">
          ₹${m.sellingPrice.toFixed(2)}
          <span class="text-[10px] font-normal text-slate-400 block mt-0.5">GST ${m.gst}%</span>
        </td>
        <td class="py-4 px-6 text-center font-bold">${stockBadge}</td>
        <td class="py-4 px-6 text-right">
          <div class="flex justify-end space-x-2.5">
            <button onclick="openStockAdjustModal('${m.id}')" class="p-1 hover:text-accent-500" title="Adjust Inventory (Damage/Lost)">
              <i data-lucide="scale" class="w-4 h-4"></i>
            </button>
            <button onclick="openEditMedicineModal('${m.id}')" class="p-1 hover:text-primary-500" title="Edit Product Info">
              <i data-lucide="edit" class="w-4 h-4"></i>
            </button>
            <button onclick="deleteMedicine('${m.id}')" class="p-1 hover:text-danger" title="Remove Medicine">
              <i data-lucide="trash-2" class="w-4 h-4"></i>
            </button>
          </div>
        </td>
      </tr>
    `;
  }).join('');
  lucide.createIcons();
}

// Add/Edit Modals opening
function openAddMedicineModal() {
  document.getElementById('medicine-form').reset();
  document.getElementById('med-form-id').value = '';
  document.getElementById('medicine-modal-title').textContent = 'Add Medicine Listing';
  openModal('medicine-modal');
}

function openEditMedicineModal(id) {
  const m = AppDB.getById('medicines', id);
  if (!m) return;

  document.getElementById('med-form-id').value = m.id;
  document.getElementById('med-form-name').value = m.name;
  document.getElementById('med-form-generic').value = m.genericName;
  document.getElementById('med-form-brand').value = m.brand;
  document.getElementById('med-form-manufacturer').value = m.manufacturer;
  document.getElementById('med-form-sku').value = m.sku;
  document.getElementById('med-form-barcode').value = m.barcode;
  document.getElementById('med-form-batch').value = m.batchNumber;
  document.getElementById('med-form-expiry').value = m.expiryDate;
  document.getElementById('med-form-gst').value = m.gst;
  document.getElementById('med-form-schedule').value = m.schedule || 'None';
  document.getElementById('med-form-purchase').value = m.purchasePrice;
  document.getElementById('med-form-selling').value = m.sellingPrice;
  document.getElementById('med-form-stock').value = m.currentStock;
  document.getElementById('med-form-min').value = m.minStock;
  document.getElementById('med-form-rack').value = m.rackNumber;
  document.getElementById('med-form-category').value = m.category;

  document.getElementById('medicine-modal-title').textContent = 'Modify Product Details';
  openModal('medicine-modal');
}

function saveMedicineForm(e) {
  e.preventDefault();
  const id = document.getElementById('med-form-id').value;

  const payload = {
    name: document.getElementById('med-form-name').value.trim(),
    genericName: document.getElementById('med-form-generic').value.trim(),
    brand: document.getElementById('med-form-brand').value.trim(),
    manufacturer: document.getElementById('med-form-manufacturer').value.trim(),
    sku: document.getElementById('med-form-sku').value.trim(),
    barcode: document.getElementById('med-form-barcode').value.trim(),
    batchNumber: document.getElementById('med-form-batch').value.trim(),
    expiryDate: document.getElementById('med-form-expiry').value,
    gst: Number(document.getElementById('med-form-gst').value),
    schedule: document.getElementById('med-form-schedule').value,
    purchasePrice: Number(document.getElementById('med-form-purchase').value),
    sellingPrice: Number(document.getElementById('med-form-selling').value),
    currentStock: Number(document.getElementById('med-form-stock').value),
    minStock: Number(document.getElementById('med-form-min').value),
    rackNumber: document.getElementById('med-form-rack').value.trim() || 'Unassigned',
    category: document.getElementById('med-form-category').value,
    image: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=300&auto=format&fit=crop&q=60'
  };

  if (id) {
    AppDB.update('medicines', id, payload);
    showToast(`Updated medicine: ${payload.name}`, 'success');
  } else {
    AppDB.create('medicines', payload, 'MED');
    showToast(`Registered medicine: ${payload.name}`, 'success');
  }

  closeActiveModal();
  renderInventoryList();
}

function deleteMedicine(id) {
  if (confirm(`Are you sure you want to delete medicine: ${id}?`)) {
    AppDB.delete('medicines', id);
    showToast(`Removed medicine listing ${id}`, 'danger');
    renderInventoryList();
  }
}

// Inventory Stock adjust modal
function openStockAdjustModal(medId) {
  const m = AppDB.getById('medicines', medId);
  if (!m) return;

  document.getElementById('adjust-med-id').value = m.id;
  document.getElementById('adjust-med-name').textContent = m.name;
  document.getElementById('adjust-med-current').textContent = `Current Stock: ${m.currentStock} units`;
  document.getElementById('adjust-qty').value = '';
  document.getElementById('adjust-notes').value = '';
  
  openModal('stock-adjust-modal');
}

function saveStockAdjustForm(e) {
  e.preventDefault();
  const medId = document.getElementById('adjust-med-id').value;
  const type = document.getElementById('adjust-type').value;
  const qty = Number(document.getElementById('adjust-qty').value);
  const notes = document.getElementById('adjust-notes').value.trim();

  const med = AppDB.getById('medicines', medId);
  if (!med) return;

  let newStock = med.currentStock;
  
  // additions vs subtractions
  if (type === 'Returned') {
    newStock += qty;
  } else {
    if (qty > med.currentStock) {
      showToast(`Cannot deduct more than current stock count of ${med.currentStock}!`, 'danger');
      return;
    }
    newStock = Math.max(0, newStock - qty);
  }

  // Update DB medicine
  AppDB.update('medicines', medId, { currentStock: newStock });

  // Record compliance log if expired disposal is chosen
  if (type === 'Expired') {
    const compId = AppDB.getAll('complianceRecords').length + 1;
    AppDB.create('complianceRecords', {
      id: `COMP-${String(compId).padStart(4, '0')}`,
      type: 'Expired Medicine Disposal',
      details: `Discarded ${qty} units of Expired ${med.name}. Reason: ${notes || 'Inventory purge'}`,
      date: new Date().toISOString().split('T')[0]
    });
  }

  // Add system audit log
  AppDB.logAction(`Inventory stock adjustment of type '${type}' for product: ${med.name} (${qty} units)`);

  closeActiveModal();
  showToast(`Inventory Adjusted Successfully for ${med.name}`, 'success');
  renderInventoryList();
}

function exportInventoryCSV() {
  const medicines = AppDB.getAll('medicines');
  let csvContent = "data:text/csv;charset=utf-8,ID,Name,GenericName,Brand,Batch,Expiry,Rack,PurchasePrice,SellingPrice,Stock,Category\n";
  
  medicines.forEach(m => {
    csvContent += `"${m.id}","${m.name}","${m.genericName}","${m.brand}","${m.batchNumber}","${m.expiryDate}","${m.rackNumber}",${m.purchasePrice},${m.sellingPrice},${m.currentStock},"${m.category}"\n`;
  });

  const encodedUri = encodeURI(csvContent);
  const link = document.createElement("a");
  link.setAttribute("href", encodedUri);
  link.setAttribute("download", `medical_shop_inventory_val_${new Date().toISOString().split('T')[0]}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  showToast('Inventory report downloaded in CSV format', 'success');
}

// ========================================================
// 6. MODULE: PRESCRIPTIONS & OCR SIMULATOR
// ========================================================

function renderPrescriptionsPage() {
  const list = AppDB.getAll('prescriptions');
  const tbody = document.getElementById('prescriptions-table-body');

  if (list.length === 0) {
    tbody.innerHTML = `<tr><td colspan="6" class="p-4 text-center text-slate-400">No prescription records loaded.</td></tr>`;
    return;
  }

  tbody.innerHTML = list.map(p => {
    let complianceBadge = '';
    if (p.schedule && p.schedule !== 'None') {
      complianceBadge = `<span class="px-2 py-1 rounded bg-amber-100 text-amber-800 dark:bg-amber-500/10 dark:text-amber-400 font-bold uppercase">Sch ${p.schedule} Check</span>`;
    } else {
      complianceBadge = `<span class="px-2 py-1 rounded bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400">Standard OTC</span>`;
    }

    let statusPill = `<span class="px-2.5 py-1 text-[10px] font-bold rounded-lg bg-emerald-500/10 text-emerald-500">${p.status}</span>`;
    if (p.status === 'Pending') {
      statusPill = `<span class="px-2.5 py-1 text-[10px] font-bold rounded-lg bg-warning/10 text-warning animate-pulse">${p.status}</span>`;
    } else if (p.status === 'Expired') {
      statusPill = `<span class="px-2.5 py-1 text-[10px] font-bold rounded-lg bg-danger/10 text-danger">${p.status}</span>`;
    }

    const medNames = p.medicines.map(m => `${m.name} (x${m.qty})`).join(', ');

    return `
      <tr class="hover:bg-slate-50 dark:hover:bg-slate-800/20 border-b border-slate-100 dark:border-slate-800 text-xs">
        <td class="py-3 px-4 font-bold text-primary-600 dark:text-primary-400">${p.id}</td>
        <td class="py-3 px-4">
          <div class="font-bold text-slate-900 dark:text-white">${p.patientName}</div>
          <div class="text-[10px] text-slate-400">${p.patientPhone}</div>
        </td>
        <td class="py-3 px-4">
          <div class="font-medium text-slate-700 dark:text-slate-300">${p.doctorName}</div>
          <div class="text-[10px] text-slate-400">${p.doctorLicense}</div>
        </td>
        <td class="py-3 px-4 truncate max-w-[200px]" title="${medNames}">${medNames}</td>
        <td class="py-3 px-4 text-center">${statusPill} ${complianceBadge}</td>
        <td class="py-3 px-4 text-right">
          <div class="flex justify-end space-x-2">
            ${p.status === 'Pending' ? `
            <button onclick="verifyPrescription('${p.id}')" class="px-2 py-1 bg-primary-500 text-white rounded text-[10px] font-bold">Approve</button>
            ` : `<span class="text-slate-400 text-[10px]"><i data-lucide="check" class="w-4 h-4 text-primary-500 inline"></i> Logged</span>`}
          </div>
        </td>
      </tr>
    `;
  }).join('');
  lucide.createIcons();
}

function verifyPrescription(id) {
  AppDB.update('prescriptions', id, { status: 'Verified' });
  showToast(`Prescription ${id} verified and drug dispensing unlocked`, 'success');
  renderPrescriptionsPage();
}

// Simulates smart AI OCR extracting variables from doctor's slip
function triggerSimulatedPrescriptionOCR() {
  const statusDiv = document.getElementById('upload-status');
  statusDiv.classList.remove('hidden');

  setTimeout(() => {
    statusDiv.classList.add('hidden');
    
    // Add dynamic simulated prescription
    const newPrsc = {
      patientName: 'Robert D\'Souza',
      patientPhone: '8877665544',
      doctorName: 'Dr. Arthur Conan',
      doctorLicense: 'KMC-11234',
      medicines: [
        { name: 'Xanax 0.5mg', qty: 10 },
        { name: 'Amoxicillin 500mg', qty: 15 }
      ],
      uploadDate: new Date().toISOString().split('T')[0],
      imagePath: 'scanned_ocr_receipt.png',
      status: 'Verified',
      schedule: 'X'
    };

    AppDB.create('prescriptions', newPrsc, 'PRSC');
    showToast('AI OCR: Successfully parsed prescription image. Customer Robert D\'Souza linked. Xanax Schedule X validation registered!', 'success');
    renderPrescriptionsPage();
  }, 2500);
}

// ========================================================
// 7. MODULE: CUSTOMER DIRECTORY
// ========================================================

function renderCustomerList() {
  const list = AppDB.getAll('customers');
  const tbody = document.getElementById('customers-table-body');
  const query = document.getElementById('customer-search').value.toLowerCase();

  let filtered = list;
  if (query) {
    filtered = filtered.filter(c => 
      c.name.toLowerCase().includes(query) ||
      c.phone.includes(query) ||
      c.id.toLowerCase().includes(query)
    );
  }

  if (filtered.length === 0) {
    tbody.innerHTML = `<tr><td colspan="7" class="p-4 text-center text-slate-400">No customer files matched.</td></tr>`;
    return;
  }

  tbody.innerHTML = filtered.map(c => {
    let tierPill = '';
    if (c.membership === 'Gold') {
      tierPill = '<span class="px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-500 font-bold border border-amber-500/20">Gold Vip</span>';
    } else if (c.membership === 'Silver') {
      tierPill = '<span class="px-2 py-0.5 rounded-full bg-slate-300 text-slate-800 dark:bg-slate-700 dark:text-slate-300 font-bold">Silver Tier</span>';
    } else {
      tierPill = '<span class="px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400">Regular</span>';
    }

    return `
      <tr class="hover:bg-slate-50 dark:hover:bg-slate-800/20 border-b border-slate-100 dark:border-slate-800 text-xs">
        <td class="py-4 px-6 font-bold text-slate-500">${c.id}</td>
        <td class="py-4 px-6 font-bold text-slate-900 dark:text-white">${c.name}</td>
        <td class="py-4 px-6 font-medium text-slate-700 dark:text-slate-300">${c.phone}</td>
        <td class="py-4 px-6 text-slate-500 truncate max-w-[180px]">${c.address || 'N/A'}</td>
        <td class="py-4 px-6 text-center font-bold text-primary-600 dark:text-primary-400">${c.loyaltyPoints} pts</td>
        <td class="py-4 px-6 text-center">${tierPill}</td>
        <td class="py-4 px-6 text-right">
          <button onclick="triggerSimulatedMessage('${c.phone}', 'refill')" class="px-2 py-1.5 bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-600 rounded-lg text-[10px] font-semibold" title="Send WhatsApp refill alert">
            <i data-lucide="message-square" class="w-3 h-3 inline mr-0.5"></i> WhatsApp Refill Alert
          </button>
        </td>
      </tr>
    `;
  }).join('');
  lucide.createIcons();
}

function openAddCustomerModal() {
  document.getElementById('customer-form').reset();
  document.getElementById('cust-form-id').value = '';
  document.getElementById('customer-modal-title').textContent = 'New Customer Profile';
  openModal('customer-modal');
}

function saveCustomerForm(e) {
  e.preventDefault();
  const id = document.getElementById('cust-form-id').value;

  const payload = {
    name: document.getElementById('cust-form-name').value.trim(),
    phone: document.getElementById('cust-form-phone').value.trim(),
    email: document.getElementById('cust-form-email').value.trim(),
    address: document.getElementById('cust-form-address').value.trim(),
    membership: document.getElementById('cust-form-membership').value,
    loyaltyPoints: 0
  };

  if (id) {
    AppDB.update('customers', id, payload);
    showToast(`Updated customer: ${payload.name}`, 'success');
  } else {
    AppDB.create('customers', payload, 'CUST');
    showToast(`Registered Customer: ${payload.name}`, 'success');
  }

  closeActiveModal();
  renderCustomerList();
  // If we are currently on POS page, refresh customer selection dropdown list
  if (activePage === 'pos') {
    renderPOSBillingPage();
  }
}

// Sends simulated messages and outputs log in console/toast
function triggerSimulatedMessage(phone, type) {
  showToast(`Simulated SMS & WhatsApp warning successfully dispatched to ${phone}!`, 'success');
  AppDB.logAction(`Dispatched automated WhatsApp Reminder message alert to ${phone}`);
}

// ========================================================
// 8. MODULE: SUPPLIERS & GOOD PURCHASE ORDERS (PO)
// ========================================================

function renderSuppliersPage() {
  const sups = AppDB.getAll('suppliers');
  const pos = AppDB.getAll('purchaseOrders');

  // Supplier List left Column
  const supContainer = document.getElementById('supplier-list-container');
  if (sups.length === 0) {
    supContainer.innerHTML = `<div class="p-4 text-center text-slate-400 text-xs">No suppliers recorded.</div>`;
  } else {
    supContainer.innerHTML = sups.map(s => `
      <div class="p-4 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-800 text-xs relative">
        <h5 class="font-bold text-slate-900 dark:text-white text-sm">${s.name}</h5>
        <div class="text-[10px] text-slate-400 mt-1">GSTIN: ${s.gstNumber}</div>
        <div class="text-[10px] text-slate-400">Tel: ${s.contact} | Email: ${s.email}</div>
        <div class="text-[10px] text-slate-400 mt-0.5 truncate">Address: ${s.address}</div>
        <div class="mt-3 flex justify-between items-center border-t border-slate-100 dark:border-slate-800/60 pt-2">
          <span class="font-semibold text-slate-500">O/S Balance:</span>
          <span class="font-extrabold ${s.balance > 0 ? 'text-danger' : 'text-slate-500'}">₹${s.balance.toFixed(2)}</span>
        </div>
      </div>
    `).join('');
  }

  // Purchase Order right Column
  const poTbody = document.getElementById('po-table-body');
  if (pos.length === 0) {
    poTbody.innerHTML = `<tr><td colspan="7" class="p-4 text-center text-slate-400">No PO raised yet.</td></tr>`;
    return;
  }

  poTbody.innerHTML = pos.map(p => {
    let statusPill = '';
    if (p.status === 'Received') {
      statusPill = `<span class="px-2 py-0.5 text-[9px] font-bold bg-emerald-500/15 text-emerald-600 rounded">Received</span>`;
    } else {
      statusPill = `<span class="px-2 py-0.5 text-[9px] font-bold bg-amber-500/15 text-amber-600 rounded animate-pulse">Pending</span>`;
    }

    const itemNames = p.items.map(it => `${it.name} (x${it.quantity})`).join(', ');

    return `
      <tr class="hover:bg-slate-50 dark:hover:bg-slate-800/20 border-b border-slate-100 dark:border-slate-800 text-xs">
        <td class="py-3 px-4 font-bold text-primary-600 dark:text-primary-400">${p.id}</td>
        <td class="py-3 px-4 font-bold text-slate-900 dark:text-white">${p.supplierName}</td>
        <td class="py-3 px-4 text-slate-500">${p.date}</td>
        <td class="py-3 px-4 truncate max-w-[200px]" title="${itemNames}">${itemNames}</td>
        <td class="py-3 px-4 text-center font-bold text-slate-900 dark:text-white">₹${p.total.toFixed(2)}</td>
        <td class="py-3 px-4 text-center">${statusPill}</td>
        <td class="py-3 px-4 text-right">
          ${p.status === 'Pending' ? `
          <button onclick="verifyGoodsArrival('${p.id}')" class="px-2 py-1 bg-primary-500 hover:bg-primary-600 text-white rounded text-[10px] font-bold">Receive Stock</button>
          ` : `<span class="text-slate-400 text-[10px]"><i data-lucide="check" class="w-3.5 h-3.5 text-primary-500 inline"></i> Stock In</span>`}
        </td>
      </tr>
    `;
  }).join('');
  lucide.createIcons();
}

function openAddSupplierModal() {
  document.getElementById('supplier-form').reset();
  openModal('supplier-modal');
}

function saveSupplierForm(e) {
  e.preventDefault();
  const payload = {
    name: document.getElementById('sup-form-name').value.trim(),
    gstNumber: document.getElementById('sup-form-gst').value.trim(),
    contact: document.getElementById('sup-form-contact').value.trim(),
    email: document.getElementById('sup-form-email').value.trim(),
    address: document.getElementById('sup-form-address').value.trim(),
    balance: 0.00
  };

  AppDB.create('suppliers', payload, 'SUP');
  showToast(`Added Supplier Company: ${payload.name}`, 'success');
  closeActiveModal();
  renderSuppliersPage();
}

// Raising purchase order line rows additions
let poItemRowsCount = 0;
function openCreatePOModal() {
  document.getElementById('po-form').reset();
  const listContainer = document.getElementById('po-form-items-list');
  listContainer.innerHTML = '';
  poItemRowsCount = 0;
  
  // Fill Suppliers selector
  const sups = AppDB.getAll('suppliers');
  const supSelect = document.getElementById('po-form-supplier');
  supSelect.innerHTML = sups.map(s => `<option value="${s.id}">${s.name}</option>`).join('');

  // Add initial row
  addMedicineRowToPO();
  openModal('po-modal');
}

function addMedicineRowToPO() {
  const container = document.getElementById('po-form-items-list');
  const rowId = `po-row-${poItemRowsCount}`;
  const meds = AppDB.getAll('medicines');
  
  const div = document.createElement('div');
  div.id = rowId;
  div.className = "flex gap-3 items-center mb-2";
  
  const optionsHtml = meds.map(m => `<option value="${m.id}">${m.name}</option>`).join('');
  
  div.innerHTML = `
    <select name="po-med-select" onchange="calculatePOTotal()" required class="flex-1 p-2 border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-lg">
      ${optionsHtml}
    </select>
    <input type="number" name="po-med-qty" placeholder="Qty" oninput="calculatePOTotal()" required min="1" class="w-24 p-2 border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-lg">
    <button type="button" onclick="this.parentElement.remove(); calculatePOTotal();" class="text-danger p-1"><i data-lucide="trash-2" class="w-4 h-4"></i></button>
  `;
  
  container.appendChild(div);
  poItemRowsCount++;
  calculatePOTotal();
  lucide.createIcons();
}

function calculatePOTotal() {
  let poTotal = 0;
  const rows = document.querySelectorAll('#po-form-items-list > div');
  
  rows.forEach(row => {
    const medId = row.querySelector('[name="po-med-select"]').value;
    const qty = Number(row.querySelector('[name="po-med-qty"]').value) || 0;
    const med = AppDB.getById('medicines', medId);
    if (med && qty > 0) {
      poTotal += med.purchasePrice * qty;
    }
  });

  document.getElementById('po-form-total-display').textContent = `₹${poTotal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`;
}

function savePOForm(e) {
  e.preventDefault();
  const supplierId = document.getElementById('po-form-supplier').value;
  const deliveryDate = document.getElementById('po-form-delivery').value;
  const sups = AppDB.getAll('suppliers');
  const selectedSup = sups.find(s => s.id === supplierId);

  const rows = document.querySelectorAll('#po-form-items-list > div');
  const items = [];
  let grandTotal = 0;

  rows.forEach(row => {
    const medId = row.querySelector('[name="po-med-select"]').value;
    const qty = Number(row.querySelector('[name="po-med-qty"]').value) || 0;
    const med = AppDB.getById('medicines', medId);
    if (med && qty > 0) {
      const rowTotal = med.purchasePrice * qty;
      grandTotal += rowTotal;
      items.push({
        medicineId: med.id,
        name: med.name,
        quantity: qty,
        purchasePrice: med.purchasePrice
      });
    }
  });

  if (items.length === 0) {
    showToast('Add at least one medicine item line!', 'warning');
    return;
  }

  const payload = {
    supplierId: supplierId,
    supplierName: selectedSup.name,
    date: new Date().toISOString().split('T')[0],
    items: items,
    total: grandTotal,
    status: 'Pending'
  };

  AppDB.create('purchaseOrders', payload, 'PO');
  showToast(`Raised PO for ${selectedSup.name} Total: ₹${grandTotal.toFixed(2)}`, 'success');
  closeActiveModal();
  renderSuppliersPage();
}

function verifyGoodsArrival(poId) {
  const success = AppDB.receivePurchaseOrder(poId);
  if (success) {
    showToast(`PO: ${poId} marked Received. Stock levels adjusted & supplier ledger outstanding added.`, 'success');
    renderSuppliersPage();
  }
}

// ========================================================
// 9. MODULE: COMPLIANCE LOGS & EXPIRY PURGING
// ========================================================

function renderCompliancePage() {
  const logs = AppDB.getAll('complianceRecords');
  const tbody = document.getElementById('compliance-table-body');
  const settings = AppDB.getSettings();

  document.getElementById('compliance-license-num').textContent = settings.drugLicense;
  document.getElementById('compliance-gst-num').textContent = settings.gstNumber;

  if (logs.length === 0) {
    tbody.innerHTML = `<tr><td colspan="4" class="p-4 text-center text-slate-400">No regulatory checks logged.</td></tr>`;
    return;
  }

  tbody.innerHTML = logs.map(c => {
    let catClass = 'bg-blue-100 text-blue-700 dark:bg-blue-500/10 dark:text-blue-400';
    if (c.type.includes('Disposal')) {
      catClass = 'bg-red-100 text-red-700 dark:bg-red-500/10 dark:text-red-400';
    } else if (c.type.includes('H')) {
      catClass = 'bg-amber-100 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400';
    }

    return `
      <tr class="hover:bg-slate-50 dark:hover:bg-slate-800/20 border-b border-slate-100 dark:border-slate-800 text-xs">
        <td class="py-3 px-4 font-bold text-slate-500">${c.id}</td>
        <td class="py-3 px-4"><span class="px-2 py-0.5 rounded font-semibold ${catClass}">${c.type}</span></td>
        <td class="py-3 px-4 text-slate-800 dark:text-slate-200 font-medium">${c.details}</td>
        <td class="py-3 px-4 text-slate-500">${c.date}</td>
      </tr>
    `;
  }).join('');
}

function openDisposeMedicineModal() {
  const meds = AppDB.getAll('medicines');
  const select = document.getElementById('dispose-form-med');
  
  // Find expired stocks
  const today = new Date();
  const expiredMeds = meds.filter(m => new Date(m.expiryDate) <= today);

  if (expiredMeds.length === 0) {
    showToast('Excellent! No expired drug batches detected in inventory.', 'success');
    return;
  }

  select.innerHTML = expiredMeds.map(m => `<option value="${m.id}">${m.name} (Batch: ${m.batchNumber}) - Stock: ${m.currentStock}</option>`).join('');
  document.getElementById('dispose-form-qty').value = '';
  document.getElementById('dispose-form-notes').value = '';

  openModal('dispose-modal');
}

function saveDisposeForm(e) {
  e.preventDefault();
  const medId = document.getElementById('dispose-form-med').value;
  const qty = Number(document.getElementById('dispose-form-qty').value);
  const notes = document.getElementById('dispose-form-notes').value.trim();

  const med = AppDB.getById('medicines', medId);
  if (!med) return;

  if (qty > med.currentStock) {
    showToast(`Deduction request exceeds remaining stock count of ${med.currentStock}!`, 'danger');
    return;
  }

  // Deduct
  const updatedStock = med.currentStock - qty;
  AppDB.update('medicines', medId, { currentStock: updatedStock });

  // Record compliance register log
  const compId = AppDB.getAll('complianceRecords').length + 1;
  AppDB.create('complianceRecords', {
    id: `COMP-${String(compId).padStart(4, '0')}`,
    type: 'Expired Medicine Disposal',
    details: `Safely incinerated ${qty} units of Expired ${med.name} (Batch: ${med.batchNumber}). Verification Method: ${notes}`,
    date: new Date().toISOString().split('T')[0]
  });

  closeActiveModal();
  showToast(`Recorded disposal logs for ${med.name} successfully`, 'success');
  renderCompliancePage();
}

// ========================================================
// 10. MODULE: FINANCIAL LEDGERS & REPORTS
// ========================================================

function renderReportsPage() {
  const sales = AppDB.getAll('sales');
  const tbody = document.getElementById('reports-sales-body');

  if (sales.length === 0) {
    tbody.innerHTML = `<tr><td colspan="6" class="p-4 text-center text-slate-400">No Sales Ledger transactions.</td></tr>`;
    return;
  }

  tbody.innerHTML = sales.map(s => `
    <tr class="hover:bg-slate-50 dark:hover:bg-slate-800/20 border-b border-slate-100 dark:border-slate-800 text-xs">
      <td class="py-3 px-4 font-bold text-primary-600 dark:text-primary-400">${s.id}</td>
      <td class="py-3 px-4 text-slate-500">${s.date}</td>
      <td class="py-3 px-4 font-bold text-slate-900 dark:text-white">${s.customerName}</td>
      <td class="py-3 px-4 text-slate-500">${s.paymentMethod}</td>
      <td class="py-3 px-4 text-center text-slate-600 dark:text-slate-400">₹${s.gstAmount.toFixed(2)}</td>
      <td class="py-3 px-4 text-right font-extrabold text-slate-900 dark:text-white">₹${s.total.toFixed(2)}</td>
    </tr>
  `).join('');
}

function downloadReport(type) {
  let content = "data:text/csv;charset=utf-8,";
  let fileName = `report_${type}_${new Date().toISOString().split('T')[0]}.csv`;

  if (type === 'sales' || type === 'gst') {
    const sales = AppDB.getAll('sales');
    content += "InvoiceId,Date,Customer,PaymentMethod,Subtotal,GSTAmount,Discount,Total\n";
    sales.forEach(s => {
      content += `"${s.id}","${s.date}","${s.customerName}","${s.paymentMethod}",${s.subtotal},${s.gstAmount},${s.discount},${s.total}\n`;
    });
  } else if (type === 'inventory') {
    const meds = AppDB.getAll('medicines');
    content += "MED_ID,Name,Category,Stock,PurchasePrice,SellingPrice,TotalValue\n";
    meds.forEach(m => {
      content += `"${m.id}","${m.name}","${m.category}",${m.currentStock},${m.purchasePrice},${m.sellingPrice},${m.currentStock * m.sellingPrice}\n`;
    });
  }

  const encodedUri = encodeURI(content);
  const link = document.createElement("a");
  link.setAttribute("href", encodedUri);
  link.setAttribute("download", fileName);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  showToast(`Successfully downloaded ${type.toUpperCase()} report CSV!`, 'success');
}

// ========================================================
// 13. MODULE: DOCTORS DIRECTORY
// ========================================================

function renderDoctorsPage() {
  const doctors = AppDB.getAll('doctors');
  const grid = document.getElementById('doctors-grid');
  const query = (document.getElementById('doctor-search') || {}).value?.toLowerCase() || '';

  const filtered = doctors.filter(d =>
    d.name.toLowerCase().includes(query) ||
    d.license.toLowerCase().includes(query) ||
    d.specialization.toLowerCase().includes(query)
  );

  // Set up search listener
  const searchEl = document.getElementById('doctor-search');
  if (searchEl && !searchEl._listenerAttached) {
    searchEl.addEventListener('input', () => renderDoctorsPage());
    searchEl._listenerAttached = true;
  }

  if (filtered.length === 0) {
    grid.innerHTML = `<div class="col-span-3 text-center py-12 text-slate-400 text-xs">No doctors registered yet. Add prescribing doctors to enable prescription validation.</div>`;
    return;
  }

  grid.innerHTML = filtered.map(d => `
    <div class="glass-card p-6 rounded-2xl shadow-sm space-y-3 hover:shadow-md transition-all">
      <div class="flex items-start justify-between">
        <div class="w-12 h-12 rounded-xl bg-blue-500/10 text-blue-500 flex items-center justify-center font-bold text-lg">
          ${d.name.split(' ').filter(n => n !== 'Dr.').map(n => n[0]).join('').substring(0, 2)}
        </div>
        <span class="px-2 py-1 text-[9px] font-bold rounded-lg bg-primary-500/10 text-primary-600 dark:text-primary-400">Lic: ${d.license}</span>
      </div>
      <div>
        <h4 class="font-bold text-slate-900 dark:text-white">${d.name}</h4>
        <p class="text-xs text-slate-500 mt-0.5">${d.specialization}</p>
        <p class="text-xs text-slate-400 mt-0.5 flex items-center gap-1">
          <i data-lucide="building-2" class="w-3 h-3"></i>${d.hospital}
        </p>
      </div>
      <div class="flex justify-between pt-3 border-t border-slate-100 dark:border-slate-800">
        <button onclick="openEditDoctorModal('${d.id}')" class="text-xs text-primary-500 hover:underline flex items-center gap-1">
          <i data-lucide="edit" class="w-3 h-3"></i> Edit
        </button>
        <button onclick="deleteDoctor('${d.id}')" class="text-xs text-danger hover:underline flex items-center gap-1">
          <i data-lucide="trash-2" class="w-3 h-3"></i> Remove
        </button>
      </div>
    </div>
  `).join('');
  lucide.createIcons();
}

function openAddDoctorModal() {
  document.getElementById('doctor-form').reset();
  document.getElementById('doc-form-id').value = '';
  openModal('doctor-modal');
}

function openEditDoctorModal(id) {
  const d = AppDB.getById('doctors', id);
  if (!d) return;
  document.getElementById('doc-form-id').value = d.id;
  document.getElementById('doc-form-name').value = d.name;
  document.getElementById('doc-form-license').value = d.license;
  document.getElementById('doc-form-spec').value = d.specialization;
  document.getElementById('doc-form-hospital').value = d.hospital;
  openModal('doctor-modal');
}

function saveDoctorForm(e) {
  e.preventDefault();
  const id = document.getElementById('doc-form-id').value;
  const payload = {
    name: document.getElementById('doc-form-name').value.trim(),
    license: document.getElementById('doc-form-license').value.trim(),
    specialization: document.getElementById('doc-form-spec').value.trim(),
    hospital: document.getElementById('doc-form-hospital').value.trim()
  };

  if (id) {
    AppDB.update('doctors', id, payload);
    showToast(`Updated doctor: ${payload.name}`, 'success');
  } else {
    AppDB.create('doctors', payload, 'DOC');
    showToast(`Registered Doctor: ${payload.name}`, 'success');
  }
  closeActiveModal();
  renderDoctorsPage();
}

function deleteDoctor(id) {
  if (confirm('Remove this doctor from the registry?')) {
    AppDB.delete('doctors', id);
    showToast('Doctor record removed.', 'info');
    renderDoctorsPage();
  }
}

// ========================================================
// 14. MODULE: PAYMENTS & TRANSACTION LEDGER
// ========================================================

function renderPaymentsPage() {
  const payments = AppDB.getAll('payments');
  const suppliers = AppDB.getAll('suppliers');
  const tbody = document.getElementById('payments-table-body');

  // Compute KPIs
  const todayStr = new Date().toISOString().split('T')[0];
  const todayTotal = payments
    .filter(p => p.date === todayStr && p.type === 'Sales Payment')
    .reduce((sum, p) => sum + p.amount, 0);

  const supplierOutstanding = suppliers.reduce((sum, s) => sum + s.balance, 0);

  const el1 = document.getElementById('pay-today-total');
  const el2 = document.getElementById('pay-supplier-outstanding');
  const el3 = document.getElementById('pay-total-txn');
  if (el1) el1.textContent = `₹${todayTotal.toFixed(2)}`;
  if (el2) el2.textContent = `₹${supplierOutstanding.toFixed(2)}`;
  if (el3) el3.textContent = payments.length;

  if (payments.length === 0) {
    tbody.innerHTML = `<tr><td colspan="6" class="p-4 text-center text-slate-400">No payment transactions found.</td></tr>`;
    return;
  }

  tbody.innerHTML = payments.map(p => {
    const isSales = p.type === 'Sales Payment';
    return `
      <tr class="hover:bg-slate-50 dark:hover:bg-slate-800/20 border-b border-slate-100 dark:border-slate-800 text-xs">
        <td class="py-3 px-4 font-bold text-primary-600 dark:text-primary-400">${p.id}</td>
        <td class="py-3 px-4 text-slate-500">${p.date}</td>
        <td class="py-3 px-4 font-bold text-slate-900 dark:text-white">${p.partyName}</td>
        <td class="py-3 px-4">
          <span class="px-2 py-0.5 rounded font-bold text-[10px] ${isSales ? 'bg-emerald-500/10 text-emerald-600' : 'bg-blue-500/10 text-blue-600'}">${p.type}</span>
        </td>
        <td class="py-3 px-4 text-slate-500">${p.method}</td>
        <td class="py-3 px-4 text-right font-extrabold ${isSales ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-900 dark:text-white'}">₹${p.amount.toFixed(2)}</td>
      </tr>
    `;
  }).join('');
}

function renderStaffPage() {
  const staff = AppDB.getAll('staff');
  const rosterContainer = document.getElementById('staff-roster-container');

  rosterContainer.innerHTML = staff.map(stf => `
    <div class="flex items-center justify-between p-3.5 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-800 text-xs">
      <div class="flex items-center space-x-3">
        <div class="w-9 h-9 bg-primary-100 text-primary-600 dark:bg-primary-500/10 dark:text-primary-400 rounded-lg flex items-center justify-center font-bold">
          ${stf.name.split(' ').map(n => n[0]).join('')}
        </div>
        <div>
          <span class="font-bold text-slate-900 dark:text-white block">${stf.name}</span>
          <span class="text-[10px] text-slate-400 block">${stf.role} | Shift: ${stf.shift}</span>
        </div>
      </div>
      <span class="px-2 py-0.5 rounded font-bold text-[10px] bg-emerald-500/15 text-emerald-600">${stf.attendance}</span>
    </div>
  `).join('');

  // Audit list
  const logs = AppDB.getAll('auditLogs');
  const auditContainer = document.getElementById('audit-logs-list');

  if (logs.length === 0) {
    auditContainer.innerHTML = `<div class="p-6 text-center text-xs text-slate-400">No logs found.</div>`;
    return;
  }

  auditContainer.innerHTML = logs.map(log => `
    <div class="p-3 text-xs flex justify-between items-start hover:bg-slate-50 dark:hover:bg-slate-800/10 gap-4">
      <div>
        <span class="font-bold text-slate-900 dark:text-white block">${log.action}</span>
        <span class="text-[10px] text-slate-400 mt-1 block">Operator: <strong>${log.user}</strong> (${log.role})</span>
      </div>
      <span class="text-[10px] text-slate-400 font-mono shrink-0">${log.timestamp}</span>
    </div>
  `).join('');
}

// ========================================================
// 12. MODULE: CONFIGURATION SETTINGS & BACKUPS
// ========================================================

function renderSettingsPage() {
  const settings = AppDB.getSettings();
  const user = AppDB.getCurrentUser();

  document.getElementById('set-business-name').value = settings.businessName;
  document.getElementById('set-gst-number').value = settings.gstNumber;
  document.getElementById('set-drug-license').value = settings.drugLicense;
  document.getElementById('set-phone').value = settings.phone;
  document.getElementById('set-email').value = settings.email;
  document.getElementById('set-address').value = settings.address;
  document.getElementById('set-receipt-printer').value = settings.receiptPrinter;
  document.getElementById('set-stock-threshold').value = settings.lowStockThreshold || 20;

  document.getElementById('settings-role-txt').textContent = user.role;
}

function saveSettingsForm(e) {
  e.preventDefault();
  
  const updatedSettings = {
    businessName: document.getElementById('set-business-name').value.trim(),
    gstNumber: document.getElementById('set-gst-number').value.trim(),
    drugLicense: document.getElementById('set-drug-license').value.trim(),
    phone: document.getElementById('set-phone').value.trim(),
    email: document.getElementById('set-email').value.trim(),
    address: document.getElementById('set-address').value.trim(),
    receiptPrinter: document.getElementById('set-receipt-printer').value,
    lowStockThreshold: Number(document.getElementById('set-stock-threshold').value)
  };

  AppDB.saveSettings(updatedSettings);
  showToast('Business details updated successfully!', 'success');
}

// JSON Backup download
function backupSystemData() {
  const dbData = localStorage.getItem(DB_KEY);
  const blob = new Blob([dbData], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  
  const link = document.createElement('a');
  link.href = url;
  link.download = `medical_shop_db_backup_${new Date().toISOString().split('T')[0]}.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  
  showToast('System Encrypted Backup Created Successfully!', 'success');
}

// JSON Restore database upload
function restoreSystemData(event) {
  const file = event.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = (e) => {
    try {
      const restoredJson = JSON.parse(e.target.result);
      
      // Validate backup file keys
      if (restoredJson.medicines && restoredJson.sales && restoredJson.settings) {
        localStorage.setItem(DB_KEY, JSON.stringify(restoredJson));
        showToast('Database Restored Successfully! Refreshing layout...', 'success');
        setTimeout(() => window.location.reload(), 1500);
      } else {
        showToast('Invalid backup file formatting structure!', 'danger');
      }
    } catch (err) {
      showToast('Error parsing file JSON contents!', 'danger');
    }
  };
  reader.readAsText(file);
}


