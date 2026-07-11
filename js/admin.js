/**
 * admin.js
 * Admin Views: Dashboard Analytics, Vendor CRUD, Ledger Verification, Settings & Logs
 */

const AdminPortal = {
  // --- DASHBOARD RENDERER ---
  async renderDashboard(container) {
    container.innerHTML = `
      <div class="kpi-grid">
        <div class="glass-card kpi-card">
          <div>
            <div class="kpi-title">Total Vendors</div>
            <div class="kpi-value" id="kpi-total-vendors">-</div>
          </div>
          <div class="kpi-icon">
            <svg width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>
          </div>
        </div>
        <div class="glass-card kpi-card success">
          <div>
            <div class="kpi-title">Ledgers Received</div>
            <div class="kpi-value" id="kpi-received">-</div>
          </div>
          <div class="kpi-icon">
            <svg width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path></svg>
          </div>
        </div>
        <div class="glass-card kpi-card warning">
          <div>
            <div class="kpi-title">Pending Submissions</div>
            <div class="kpi-value" id="kpi-pending">-</div>
          </div>
          <div class="kpi-icon">
            <svg width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
          </div>
        </div>
        <div class="glass-card kpi-card success">
          <div>
            <div class="kpi-title">Verified Submissions</div>
            <div class="kpi-value" id="kpi-verified">-</div>
          </div>
          <div class="kpi-icon">
            <svg width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
          </div>
        </div>
        <div class="glass-card kpi-card error">
          <div>
            <div class="kpi-title">Rejected Submissions</div>
            <div class="kpi-value" id="kpi-rejected">-</div>
          </div>
          <div class="kpi-icon">
            <svg width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
          </div>
        </div>
        <div class="glass-card kpi-card">
          <div>
            <div class="kpi-title">Completion Rate</div>
            <div class="kpi-value" id="kpi-completion">-</div>
          </div>
          <div class="kpi-icon">
            <svg width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M11 3.055A9.001 9.001 0 1020.945 13H11V3.055z"></path><path d="M20.488 9H15V3.512A9.025 9.025 0 0120.488 9z"></path></svg>
          </div>
        </div>
      </div>

      <div style="display: grid; grid-template-columns: 2fr 1fr; gap: 1.5rem; margin-bottom: 1.5rem;" class="responsive-grid">
        <!-- Chart Section -->
        <div class="glass-card" style="min-height: 380px;">
          <h3>Monthly Submissions Trend</h3>
          <p style="color: var(--text-secondary); font-size: 0.8125rem; margin-bottom: 1.5rem;">Comparison of Uploaded versus Verified Ledgers over time.</p>
          <div style="height: 280px; position: relative;">
            <canvas id="submissions-chart"></canvas>
          </div>
        </div>

        <!-- Late/Pending Vendors list -->
        <div class="glass-card" style="display: flex; flex-direction: column;">
          <h3>Pending Submissions</h3>
          <p style="color: var(--text-secondary); font-size: 0.8125rem; margin-bottom: 1.5rem;">Active vendors who have not uploaded for this month.</p>
          <div style="flex: 1; overflow-y: auto; max-height: 280px;" id="pending-vendors-list">
            <div class="spinner-container"><div class="spinner"></div></div>
          </div>
        </div>
      </div>

      <div class="glass-card">
        <h3>Recent System Activity</h3>
        <p style="color: var(--text-secondary); font-size: 0.8125rem; margin-bottom: 1.5rem;">Audit logs of actions performed by administrators and vendors.</p>
        <div id="recent-activity-container">
          <div class="spinner-container"><div class="spinner"></div></div>
        </div>
      </div>
    `;

    const res = await API.request('getDashboard');
    if (res.success) {
      const stats = res.data;
      
      // Update KPIs
      document.getElementById('kpi-total-vendors').innerText = stats.kpis.totalVendors;
      document.getElementById('kpi-received').innerText = stats.kpis.ledgersReceived;
      document.getElementById('kpi-pending').innerText = stats.kpis.pending;
      document.getElementById('kpi-verified').innerText = stats.kpis.verified;
      document.getElementById('kpi-rejected').innerText = stats.kpis.rejected;
      document.getElementById('kpi-completion').innerText = stats.kpis.completionRate + '%';

      // Render Charts
      this.initSubmissionsChart(stats.monthlyTrend);

      // Render Pending list
      const pendingContainer = document.getElementById('pending-vendors-list');
      if (stats.pendingVendors.length === 0) {
        pendingContainer.innerHTML = `
          <div class="empty-state" style="padding: 1rem;">
            <span style="font-size: 0.875rem; color: var(--color-success);">All vendors submitted!</span>
          </div>
        `;
      } else {
        pendingContainer.innerHTML = stats.pendingVendors.map(v => `
          <div style="display: flex; justify-content: space-between; align-items: center; padding: 0.75rem 0; border-bottom: 1px solid var(--border-color);">
            <div>
              <div style="font-weight: 500; font-size: 0.875rem;">${v.vendorName}</div>
              <div style="font-size: 0.75rem; color: var(--text-muted);">${v.vendorId}</div>
            </div>
            <a href="mailto:${v.email}" class="btn btn-secondary" style="padding: 0.25rem 0.5rem; font-size: 0.75rem;">Remind</a>
          </div>
        `).join('');
      }

      // Render Activity Logs
      const activityContainer = document.getElementById('recent-activity-container');
      if (stats.recentActivity.length === 0) {
        activityContainer.innerHTML = '<div class="empty-state">No recent activities logged.</div>';
      } else {
        activityContainer.innerHTML = `
          <div class="table-container">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Timestamp</th>
                  <th>User</th>
                  <th>Role</th>
                  <th>Action</th>
                  <th>Details</th>
                </tr>
              </thead>
              <tbody>
                ${stats.recentActivity.map(log => `
                  <tr>
                    <td>${Format.date(log.CreatedDate)}</td>
                    <td><strong>${log.Username}</strong></td>
                    <td><span class="badge ${log.Role === 'ADMIN' ? 'badge-verified' : 'badge-pending'}">${log.Role}</span></td>
                    <td><strong>${log.Action}</strong></td>
                    <td style="color: var(--text-secondary);">${log.Details}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        `;
      }
    }
  },

  // ChartJS initializer
  initSubmissionsChart(trendData) {
    const ctx = document.getElementById('submissions-chart').getContext('2d');
    
    // Cleanup existing charts if any
    if (window.submissionsChartInstance) {
      window.submissionsChartInstance.destroy();
    }

    const labels = trendData.map(t => t.label);
    const uploadedData = trendData.map(t => t.uploaded);
    const verifiedData = trendData.map(t => t.verified);

    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    const gridColor = isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.05)';
    const textColor = isDark ? '#94a3b8' : '#475569';

    window.submissionsChartInstance = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: labels,
        datasets: [
          {
            label: 'Uploaded',
            data: uploadedData,
            backgroundColor: '#3b82f6',
            borderRadius: 6
          },
          {
            label: 'Verified',
            data: verifiedData,
            backgroundColor: '#10b981',
            borderRadius: 6
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            labels: { color: textColor }
          }
        },
        scales: {
          x: {
            grid: { color: gridColor },
            ticks: { color: textColor }
          },
          y: {
            grid: { color: gridColor },
            ticks: { color: textColor, stepSize: 1 }
          }
        }
      }
    });

    // Handle theme change updates
    const redrawChart = () => {
      this.initSubmissionsChart(trendData);
      window.removeEventListener('themechanged', redrawChart);
    };
    window.addEventListener('themechanged', redrawChart);
  },

  // --- VENDOR MASTER SCREEN ---
  async renderVendors(container) {
    container.innerHTML = `
      <div class="glass-card" style="margin-bottom: 1.5rem;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5rem; flex-wrap: wrap; gap: 1rem;">
          <h2>Vendor Directory Master</h2>
          <button class="btn btn-primary" id="add-vendor-btn">
            <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M12 4v16m8-8H4"></path></svg>
            Add New Vendor
          </button>
        </div>

        <!-- Filter Controls -->
        <div style="display: grid; grid-template-columns: 2fr 1fr 1fr; gap: 1rem; margin-bottom: 1.5rem;" class="responsive-grid">
          <div class="search-bar" style="width: 100%;">
            <svg width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path></svg>
            <input type="text" id="vendor-search" class="form-control" placeholder="Search by name, ID, contact, or email...">
          </div>
          <div>
            <select id="vendor-status-filter" class="form-control">
              <option value="">All Statuses</option>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
          </div>
          <button class="btn btn-secondary" id="vendor-reset-filters">Reset Filters</button>
        </div>

        <!-- Data Grid -->
        <div id="vendor-list-container">
          <div class="spinner-container"><div class="spinner"></div></div>
        </div>
      </div>

      <!-- Add/Edit Vendor Modal Overlay -->
      <div class="modal-overlay" id="vendor-modal">
        <div class="modal-container glass-panel">
          <div class="modal-header">
            <h3 id="vendor-modal-title">Add New Vendor</h3>
            <button class="nav-action-btn" id="vendor-modal-close-btn">&times;</button>
          </div>
          <form id="vendor-form">
            <input type="hidden" id="vendor-form-id">
            <div class="modal-body">
              <div class="form-group">
                <label class="form-label" for="v-name">Vendor/Company Name *</label>
                <input type="text" id="v-name" class="form-control" required>
              </div>
              <div class="form-row-grid">
                <div class="form-group">
                  <label class="form-label" for="v-contact">Contact Person *</label>
                  <input type="text" id="v-contact" class="form-control" required>
                </div>
                <div class="form-group">
                  <label class="form-label" for="v-mobile">Mobile Number *</label>
                  <input type="tel" id="v-mobile" class="form-control" required>
                </div>
              </div>
              <div class="form-group">
                <label class="form-label" for="v-email">Email Address *</label>
                <input type="email" id="v-email" class="form-control" required>
              </div>
              <div class="form-row-grid">
                <div class="form-group">
                  <label class="form-label" for="v-gst">GSTIN Number</label>
                  <input type="text" id="v-gst" class="form-control" placeholder="e.g. 22AAAAA0000A1Z1">
                </div>
                <div class="form-group">
                  <label class="form-label" for="v-pan">PAN Number</label>
                  <input type="text" id="v-pan" class="form-control" placeholder="e.g. ABCDE1234F">
                </div>
              </div>
              <div class="form-group">
                <label class="form-label" for="v-address">Registered Address</label>
                <input type="text" id="v-address" class="form-control">
              </div>
              <div class="form-row-grid">
                <div class="form-group">
                  <label class="form-label" for="v-city">City</label>
                  <input type="text" id="v-city" class="form-control">
                </div>
                <div class="form-group">
                  <label class="form-label" for="v-state">State</label>
                  <input type="text" id="v-state" class="form-control">
                </div>
              </div>
              
              <!-- Credentials Section (Only visible for Add mode) -->
              <div id="credentials-section" style="border-top: 1px solid var(--border-color); padding-top: 1rem; margin-top: 1rem;">
                <h4>Login Credentials</h4>
                <p style="color: var(--text-secondary); font-size: 0.75rem; margin-bottom: 1rem;">Setup access username and password for this vendor.</p>
                <div class="form-row-grid">
                  <div class="form-group">
                    <label class="form-label" for="v-username">Portal Username *</label>
                    <input type="text" id="v-username" class="form-control">
                  </div>
                  <div class="form-group">
                    <label class="form-label" for="v-password">Portal Password *</label>
                    <input type="password" id="v-password" class="form-control" placeholder="Min 6 characters">
                  </div>
                </div>
              </div>
            </div>
            <div class="modal-footer">
              <button type="button" class="btn btn-secondary" id="vendor-modal-cancel-btn">Cancel</button>
              <button type="submit" class="btn btn-primary">Save Vendor</button>
            </div>
          </form>
        </div>
      </div>
    `;

    // Local State
    let vendorsList = [];
    let searchVal = '';
    let statusFilter = '';
    
    const renderTable = () => {
      const container = document.getElementById('vendor-list-container');
      
      // Apply Client Filters on loaded data
      let filtered = vendorsList;
      if (searchVal) {
        const s = searchVal.toLowerCase();
        filtered = filtered.filter(v => 
          v.VendorName.toLowerCase().includes(s) ||
          v.VendorID.toLowerCase().includes(s) ||
          v.ContactPerson.toLowerCase().includes(s) ||
          v.Email.toLowerCase().includes(s)
        );
      }
      if (statusFilter) {
        filtered = filtered.filter(v => v.Status === statusFilter);
      }

      if (filtered.length === 0) {
        container.innerHTML = '<div class="empty-state">No vendors match your search filters.</div>';
        return;
      }

      container.innerHTML = `
        <div class="table-container">
          <table class="data-table">
            <thead>
              <tr>
                <th>Vendor ID</th>
                <th>Company Name</th>
                <th>Contact Details</th>
                <th>GST / PAN</th>
                <th>Portal Access</th>
                <th>Status</th>
                <th style="text-align: right;">Actions</th>
              </tr>
            </thead>
            <tbody>
              ${filtered.map(v => `
                <tr>
                  <td><strong>${v.VendorID}</strong></td>
                  <td>
                    <div style="font-weight: 600;">${v.VendorName}</div>
                    <div style="font-size: 0.75rem; color: var(--text-muted);">Added: ${Format.date(v.CreatedDate).split(' ')[1]} ${Format.date(v.CreatedDate).split(' ')[2]} ${Format.date(v.CreatedDate).split(' ')[3]}</div>
                  </td>
                  <td>
                    <div>${v.ContactPerson}</div>
                    <div style="font-size: 0.75rem; color: var(--text-muted);">${v.Email} &bull; ${v.Mobile}</div>
                  </td>
                  <td>
                    <div>GST: ${v.GST || '-'}</div>
                    <div style="font-size: 0.75rem; color: var(--text-muted);">PAN: ${v.PAN || '-'}</div>
                  </td>
                  <td>
                    <div>Username: <strong>${v.Username}</strong></div>
                    <div style="font-size: 0.75rem; color: var(--text-muted);">Status: ${v.UserStatus}</div>
                  </td>
                  <td><span class="badge ${v.Status === 'Active' ? 'badge-verified' : 'badge-rejected'}">${v.Status}</span></td>
                  <td style="text-align: right;">
                    <div style="display: inline-flex; gap: 0.5rem;">
                      <button class="btn btn-secondary btn-icon-only edit-vendor-row-btn" data-id="${v.VendorID}" title="Edit details">
                        <svg width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path></svg>
                      </button>
                      <button class="btn ${v.Status === 'Active' ? 'btn-danger' : 'btn-success'} btn-icon-only toggle-vendor-status-btn" data-id="${v.VendorID}" data-status="${v.Status}" title="${v.Status === 'Active' ? 'Deactivate' : 'Activate'}">
                        ${v.Status === 'Active' ? 
                          `<svg width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636"></path></svg>` : 
                          `<svg width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M5 13l4 4L19 7"></path></svg>`
                        }
                      </button>
                    </div>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      `;

      // Attach row event listeners
      container.querySelectorAll('.edit-vendor-row-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          const v = vendorsList.find(x => x.VendorID === btn.getAttribute('data-id'));
          if (v) openModal(v);
        });
      });

      container.querySelectorAll('.toggle-vendor-status-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          const id = btn.getAttribute('data-id');
          const currentStatus = btn.getAttribute('data-status');
          const newStatus = currentStatus === 'Active' ? 'Inactive' : 'Active';
          
          App.confirm(
            `${newStatus === 'Active' ? 'Activate' : 'Deactivate'} Vendor`,
            `Are you sure you want to change this vendor's portal status to ${newStatus}?`,
            async () => {
              const res = await API.request('toggleVendorStatus', { vendorId: id, status: newStatus });
              if (res.success) {
                Toast.show('Vendor status updated', 'success');
                loadData();
              }
            }
          );
        });
      });
    };

    const loadData = async () => {
      const res = await API.request('getVendors');
      if (res.success) {
        vendorsList = res.data;
        renderTable();
      }
    };

    // Load initial directory
    loadData();

    // Setup input search
    document.getElementById('vendor-search').addEventListener('input', (e) => {
      searchVal = e.target.value.trim();
      renderTable();
    });

    document.getElementById('vendor-status-filter').addEventListener('change', (e) => {
      statusFilter = e.target.value;
      renderTable();
    });

    document.getElementById('vendor-reset-filters').addEventListener('click', () => {
      document.getElementById('vendor-search').value = '';
      document.getElementById('vendor-status-filter').value = '';
      searchVal = '';
      statusFilter = '';
      renderTable();
    });

    // Modal Control Logic
    const modal = document.getElementById('vendor-modal');
    const form = document.getElementById('vendor-form');
    const modalTitle = document.getElementById('vendor-modal-title');
    const credSection = document.getElementById('credentials-section');

    const openModal = (vendor = null) => {
      form.reset();
      
      if (vendor) {
        modalTitle.innerText = 'Edit Vendor Account';
        document.getElementById('vendor-form-id').value = vendor.VendorID;
        document.getElementById('v-name').value = vendor.VendorName;
        document.getElementById('v-contact').value = vendor.ContactPerson;
        document.getElementById('v-mobile').value = vendor.Mobile;
        document.getElementById('v-email').value = vendor.Email;
        document.getElementById('v-gst').value = vendor.GST;
        document.getElementById('v-pan').value = vendor.PAN;
        document.getElementById('v-address').value = vendor.Address;
        document.getElementById('v-city').value = vendor.City;
        document.getElementById('v-state').value = vendor.State;
        
        // Hide credential username/pwd setup when editing but allow password field for resets
        credSection.style.display = 'block';
        document.getElementById('v-username').disabled = true;
        document.getElementById('v-username').value = vendor.Username;
        document.getElementById('v-password').placeholder = 'Enter new password to reset';
        document.getElementById('v-password').required = false;
      } else {
        modalTitle.innerText = 'Register New Vendor';
        document.getElementById('vendor-form-id').value = '';
        credSection.style.display = 'block';
        document.getElementById('v-username').disabled = false;
        document.getElementById('v-password').placeholder = '';
        document.getElementById('v-password').required = true;
      }
      
      modal.classList.add('show');
    };

    const closeModal = () => modal.classList.remove('show');

    document.getElementById('add-vendor-btn').addEventListener('click', () => openModal());
    document.getElementById('vendor-modal-close-btn').addEventListener('click', closeModal);
    document.getElementById('vendor-modal-cancel-btn').addEventListener('click', closeModal);

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const id = document.getElementById('vendor-form-id').value;
      const isEdit = !!id;

      const vendorData = {
        VendorName: document.getElementById('v-name').value.trim(),
        ContactPerson: document.getElementById('v-contact').value.trim(),
        Mobile: document.getElementById('v-mobile').value.trim(),
        Email: document.getElementById('v-email').value.trim(),
        GST: document.getElementById('v-gst').value.trim().toUpperCase(),
        PAN: document.getElementById('v-pan').value.trim().toUpperCase(),
        Address: document.getElementById('v-address').value.trim(),
        City: document.getElementById('v-city').value.trim(),
        State: document.getElementById('v-state').value.trim()
      };

      if (!isEdit) {
        vendorData.Username = document.getElementById('v-username').value.trim();
        vendorData.Password = document.getElementById('v-password').value;
      } else if (document.getElementById('v-password').value) {
        // Pass reset password value
        vendorData.Password = document.getElementById('v-password').value;
        vendorData.Email = document.getElementById('v-email').value.trim();
      }

      const btnSubmit = form.querySelector('button[type="submit"]');
      btnSubmit.disabled = true;
      btnSubmit.innerText = 'Saving...';

      let res;
      if (isEdit) {
        res = await API.request('updateVendor', { vendorId: id, vendorData: vendorData });
      } else {
        res = await API.request('createVendor', { vendorData: vendorData });
      }

      if (res.success) {
        Toast.show(isEdit ? 'Vendor details updated' : 'New Vendor registered successfully', 'success');
        closeModal();
        loadData();
      } else {
        Toast.show(res.message || 'Error occurred.', 'error');
      }
      
      btnSubmit.disabled = false;
      btnSubmit.innerText = 'Save Vendor';
    });
  },

  // --- LEDGER REGISTRY SCREEN ---
  async renderLedgers(container) {
    container.innerHTML = `
      <div class="glass-card">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5rem; flex-wrap: wrap; gap: 1rem;">
          <h2>Ledger Audit Registry</h2>
        </div>

        <!-- Advanced Filters -->
        <div style="display: grid; grid-template-columns: 2fr 1.5fr 1fr 1fr 1fr; gap: 1rem; margin-bottom: 1.5rem;" class="responsive-grid">
          <div>
            <select id="ledger-vendor-filter" class="form-control">
              <option value="">All Vendors</option>
            </select>
          </div>
          <div>
            <select id="ledger-status-filter" class="form-control">
              <option value="">All Statuses</option>
              <option value="Uploaded">Uploaded / Unverified</option>
              <option value="Verified">Verified</option>
              <option value="Rejected">Rejected</option>
              <option value="Correction Required">Correction Required</option>
            </select>
          </div>
          <div>
            <select id="ledger-month-filter" class="form-control">
              <option value="">All Months</option>
              ${Array.from({ length: 12 }, (_, i) => `<option value="${i + 1}">${Format.month(i + 1)}</option>`).join('')}
            </select>
          </div>
          <div>
            <select id="ledger-year-filter" class="form-control">
              <option value="">All Years</option>
              <option value="2026">2026</option>
              <option value="2027">2027</option>
            </select>
          </div>
          <button class="btn btn-secondary" id="ledger-reset-filters" style="width: 100%;">Reset</button>
        </div>

        <div id="ledger-list-container">
          <div class="spinner-container"><div class="spinner"></div></div>
        </div>
      </div>

      <!-- Ledger Review Modal overlay -->
      <div class="modal-overlay" id="review-modal">
        <div class="modal-container glass-panel">
          <div class="modal-header">
            <h3>Review Ledger Submission</h3>
            <button class="nav-action-btn" id="review-close-btn">&times;</button>
          </div>
          <form id="review-form">
            <input type="hidden" id="review-ledger-id">
            <div class="modal-body">
              <div class="form-group">
                <label class="form-label">Vendor Name</label>
                <div id="review-vendor-name" style="font-weight: 600; font-size: 1rem;">Acme</div>
              </div>
              <div class="form-group">
                <label class="form-label">Period</label>
                <div id="review-period" style="font-weight: 500;">January 2026</div>
              </div>
              <div class="form-group">
                <label class="form-label" for="review-status">Action Status *</label>
                <select id="review-status" class="form-control" required>
                  <option value="Verified">Approve & Verify</option>
                  <option value="Rejected">Reject</option>
                  <option value="Correction Required">Require Correction</option>
                </select>
              </div>
              <div class="form-group">
                <label class="form-label" for="review-remarks">Audit Remarks / Feedback *</label>
                <textarea id="review-remarks" class="form-control" placeholder="Provide audit details, reasons for rejection, or corrections needed..." required></textarea>
              </div>
            </div>
            <div class="modal-footer">
              <button type="button" class="btn btn-secondary" id="review-cancel-btn">Cancel</button>
              <button type="submit" class="btn btn-primary">Submit Review</button>
            </div>
          </form>
        </div>
      </div>
    `;

    // Local State
    let ledgersList = [];
    let filterVendor = '';
    let filterStatus = '';
    let filterMonth = '';
    let filterYear = '';

    // Load Vendors dropdown filter list
    const vendorsRes = await API.request('getVendors');
    if (vendorsRes.success) {
      const d = container.querySelector('#ledger-vendor-filter');
      if (d) {
        vendorsRes.data.forEach(v => {
          d.innerHTML += `<option value="${v.VendorID}">${v.VendorName} (${v.VendorID})</option>`;
        });
      }
    }

    const renderTable = () => {
      const listContainer = container.querySelector('#ledger-list-container');
      if (!listContainer) return;
      
      // Client filtering
      let filtered = ledgersList;
      if (filterVendor) filtered = filtered.filter(x => x.VendorID === filterVendor);
      if (filterStatus) filtered = filtered.filter(x => x.Status === filterStatus);
      if (filterMonth) filtered = filtered.filter(x => parseInt(x.Month) === parseInt(filterMonth));
      if (filterYear) filtered = filtered.filter(x => parseInt(x.Year) === parseInt(filterYear));

      if (filtered.length === 0) {
        listContainer.innerHTML = '<div class="empty-state">No ledger submissions match your filters.</div>';
        return;
      }

      listContainer.innerHTML = `
        <div class="table-container">
          <table class="data-table">
            <thead>
              <tr>
                <th>Period</th>
                <th>Vendor ID & Name</th>
                <th>File details</th>
                <th>Status</th>
                <th>Upload Date</th>
                <th>Verified Date</th>
                <th style="text-align: right;">Actions</th>
              </tr>
            </thead>
            <tbody>
              ${filtered.map(l => `
                <tr>
                  <td><strong>${Format.month(l.Month)} ${l.Year}</strong></td>
                  <td>
                    <div style="font-weight: 600;">${l.VendorName}</div>
                    <div style="font-size: 0.75rem; color: var(--text-muted);">${l.VendorID} &bull; v${l.Version}</div>
                  </td>
                  <td>
                    <div><a href="#" class="preview-file-link" data-url="${l.DriveFileURL}" data-title="${l.FileName}">${l.FileName}</a></div>
                    <div style="font-size: 0.75rem; color: var(--text-muted);">${Format.fileSize(l.FileSize)}</div>
                  </td>
                  <td>
                    <span class="badge badge-${l.Status.toLowerCase().replace(' ', '-')}">${l.Status}</span>
                    ${l.Remarks ? `<div style="font-size: 0.75rem; color: var(--text-muted); margin-top: 0.25rem; max-width: 200px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;" title="${l.Remarks}">Remarks: ${l.Remarks}</div>` : ''}
                  </td>
                  <td>${Format.date(l.UploadDate)}</td>
                  <td>${l.VerifiedDate ? Format.date(l.VerifiedDate) : '-'}</td>
                  <td style="text-align: right;">
                    <div style="display: inline-flex; gap: 0.5rem;">
                      <button class="btn btn-secondary btn-icon-only preview-ledger-btn" data-url="${l.DriveFileURL}" data-title="${l.FileName}" title="Preview document">
                        <svg width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path><path d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"></path></svg>
                      </button>
                      <button class="btn btn-primary btn-icon-only review-ledger-btn" data-id="${l.LedgerID}" data-vendor="${l.VendorName}" data-period="${Format.month(l.Month)} ${l.Year}" title="Audit / Verification">
                        <svg width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"></path></svg>
                      </button>
                      <button class="btn btn-danger btn-icon-only delete-ledger-btn" data-id="${l.LedgerID}" title="Delete record">
                        <svg width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
                      </button>
                    </div>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      `;

      // Handlers
      container.querySelectorAll('.preview-file-link, .preview-ledger-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
          e.preventDefault();
          const url = btn.getAttribute('data-url');
          const title = btn.getAttribute('data-title');
          App.preview(title, url);
        });
      });

      container.querySelectorAll('.review-ledger-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          const id = btn.getAttribute('data-id');
          const vendor = btn.getAttribute('data-vendor');
          const period = btn.getAttribute('data-period');
          openReviewModal(id, vendor, period);
        });
      });

      container.querySelectorAll('.delete-ledger-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          const id = btn.getAttribute('data-id');
          App.confirm(
            'Delete Ledger Submission',
            'Are you sure you want to permanently delete this ledger submission and delete the PDF from Google Drive?',
            async () => {
              const res = await API.request('deleteLedger', { ledgerId: id });
              if (res.success) {
                Toast.show('Ledger deleted successfully', 'success');
                loadLedgers();
              }
            }
          );
        });
      });
    };

    const loadLedgers = async () => {
      const res = await API.request('getLedgers');
      if (res.success) {
        ledgersList = res.data;
        renderTable();
      }
    };

    // Load list
    loadLedgers();

    // Filters Listeners
    document.getElementById('ledger-vendor-filter').addEventListener('change', (e) => {
      filterVendor = e.target.value;
      renderTable();
    });
    document.getElementById('ledger-status-filter').addEventListener('change', (e) => {
      filterStatus = e.target.value;
      renderTable();
    });
    document.getElementById('ledger-month-filter').addEventListener('change', (e) => {
      filterMonth = e.target.value;
      renderTable();
    });
    document.getElementById('ledger-year-filter').addEventListener('change', (e) => {
      filterYear = e.target.value;
      renderTable();
    });
    document.getElementById('ledger-reset-filters').addEventListener('click', () => {
      document.getElementById('ledger-vendor-filter').value = '';
      document.getElementById('ledger-status-filter').value = '';
      document.getElementById('ledger-month-filter').value = '';
      document.getElementById('ledger-year-filter').value = '';
      filterVendor = '';
      filterStatus = '';
      filterMonth = '';
      filterYear = '';
      renderTable();
    });

    // Review Modal Logic
    const reviewModal = document.getElementById('review-modal');
    const reviewForm = document.getElementById('review-form');

    const openReviewModal = (id, vendorName, period) => {
      reviewForm.reset();
      document.getElementById('review-ledger-id').value = id;
      document.getElementById('review-vendor-name').innerText = vendorName;
      document.getElementById('review-period').innerText = period;
      reviewModal.classList.add('show');
    };

    const closeReviewModal = () => reviewModal.classList.remove('show');

    document.getElementById('review-close-btn').addEventListener('click', closeReviewModal);
    document.getElementById('review-cancel-btn').addEventListener('click', closeReviewModal);

    reviewForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const id = document.getElementById('review-ledger-id').value;
      const status = document.getElementById('review-status').value;
      const remarks = document.getElementById('review-remarks').value.trim();

      const btnSubmit = reviewForm.querySelector('button[type="submit"]');
      btnSubmit.disabled = true;
      btnSubmit.innerText = 'Submitting...';

      const res = await API.request('updateLedgerStatus', { ledgerId: id, status, remarks });
      if (res.success) {
        Toast.show('Audit status updated successfully', 'success');
        closeReviewModal();
        loadLedgers();
      } else {
        Toast.show(res.message || 'Audit status update failed', 'error');
      }
      btnSubmit.disabled = false;
      btnSubmit.innerText = 'Submit Review';
    });
  },

  // --- REPORTS & EXPORT SCREEN ---
  async renderReports(container) {
    container.innerHTML = `
      <div class="glass-card" style="margin-bottom: 1.5rem;">
        <h2>Financial Ledgers Reporting Center</h2>
        <p style="color: var(--text-secondary); font-size: 0.8125rem; margin-bottom: 1.5rem;">Monitor overall ledger compliance, print report lists, and backup sheets.</p>
        
        <div style="display: grid; grid-template-columns: 2fr 1fr 1fr 1.5fr; gap: 1rem; margin-bottom: 1.5rem;" class="responsive-grid">
          <div>
            <select id="report-vendor" class="form-control">
              <option value="">All Vendors</option>
            </select>
          </div>
          <div>
            <select id="report-month" class="form-control">
              <option value="">All Months</option>
              ${Array.from({ length: 12 }, (_, i) => `<option value="${i + 1}">${Format.month(i + 1)}</option>`).join('')}
            </select>
          </div>
          <div>
            <select id="report-year" class="form-control">
              <option value="2026">2026</option>
              <option value="2027">2027</option>
            </select>
          </div>
          <div style="display: flex; gap: 0.5rem;">
            <button class="btn btn-primary" id="report-search-btn" style="flex: 1;">Generate Report</button>
            <button class="btn btn-secondary" id="report-print-btn" title="Print list">Print</button>
          </div>
        </div>

        <div id="report-output-container">
          <div class="empty-state">Configure filters and click "Generate Report" to view analytics.</div>
        </div>
      </div>
    `;

    // Dropdown population
    const vendorsRes = await API.request('getVendors');
    if (vendorsRes.success) {
      const d = container.querySelector('#report-vendor');
      if (d) {
        vendorsRes.data.forEach(v => {
          d.innerHTML += `<option value="${v.VendorID}">${v.VendorName}</option>`;
        });
      }
    }

    document.getElementById('report-search-btn').addEventListener('click', async () => {
      const output = document.getElementById('report-output-container');
      const vendorId = document.getElementById('report-vendor').value;
      const month = document.getElementById('report-month').value;
      const year = document.getElementById('report-year').value;

      output.innerHTML = '<div class="spinner-container"><div class="spinner"></div></div>';

      const filters = { vendorId, month, year };
      const res = await API.request('getLedgers', { filters });
      
      if (res.success) {
        const records = res.data;
        if (records.length === 0) {
          output.innerHTML = '<div class="empty-state">No matching submissions found for selected filters.</div>';
          return;
        }

        // Summary Statistics
        const verified = records.filter(r => r.Status === 'Verified').length;
        const rejected = records.filter(r => r.Status === 'Rejected').length;
        const pending = records.filter(r => r.Status === 'Uploaded').length;
        const completionRate = Math.round((verified / records.length) * 100);

        output.innerHTML = `
          <div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 1rem; margin-bottom: 2rem;" class="responsive-grid">
            <div class="glass-card" style="padding: 1rem; text-align: center;">
              <div style="font-size: 0.8125rem; color: var(--text-muted);">Total Ledgers</div>
              <strong style="font-size: 1.5rem;">${records.length}</strong>
            </div>
            <div class="glass-card" style="padding: 1rem; text-align: center; border-color: rgba(16, 185, 129, 0.3);">
              <div style="font-size: 0.8125rem; color: var(--text-muted);">Verified</div>
              <strong style="font-size: 1.5rem; color: var(--color-success);">${verified}</strong>
            </div>
            <div class="glass-card" style="padding: 1rem; text-align: center; border-color: rgba(239, 68, 68, 0.3);">
              <div style="font-size: 0.8125rem; color: var(--text-muted);">Rejected</div>
              <strong style="font-size: 1.5rem; color: var(--color-error);">${rejected}</strong>
            </div>
            <div class="glass-card" style="padding: 1rem; text-align: center;">
              <div style="font-size: 0.8125rem; color: var(--text-muted);">Verification Rate</div>
              <strong style="font-size: 1.5rem;">${completionRate}%</strong>
            </div>
          </div>

          <div class="table-container">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Period</th>
                  <th>Vendor Name</th>
                  <th>Filename</th>
                  <th>Status</th>
                  <th>Upload Date</th>
                  <th>Remarks</th>
                </tr>
              </thead>
              <tbody>
                ${records.map(r => `
                  <tr>
                    <td><strong>${Format.month(r.Month)} ${r.Year}</strong></td>
                    <td>${r.VendorName}</td>
                    <td>${r.FileName}</td>
                    <td><span class="badge badge-${r.Status.toLowerCase().replace(' ', '-')}">${r.Status}</span></td>
                    <td>${Format.date(r.UploadDate)}</td>
                    <td style="color: var(--text-secondary);">${r.Remarks || '-'}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        `;
      }
    });

    document.getElementById('report-print-btn').addEventListener('click', () => {
      window.print();
    });
  },

  // --- SYSTEM CONFIG SETTINGS SCREEN ---
  async renderSettings(container) {
    container.innerHTML = `
      <div class="glass-card" style="max-width: 700px; margin: 0 auto;">
        <h2>System Configuration Settings</h2>
        <p style="color: var(--text-secondary); font-size: 0.8125rem; margin-bottom: 1.5rem;">Global parameters applied across the whole system application.</p>
        
        <form id="settings-form">
          <div class="form-group">
            <label class="form-label" for="s-company">Company/Organization Name</label>
            <input type="text" id="s-company" class="form-control" required>
          </div>
          <div class="form-group">
            <label class="form-label" for="s-logo">Navbar Logo URL</label>
            <input type="url" id="s-logo" class="form-control" required>
          </div>
          <div class="form-row-grid">
            <div class="form-group">
              <label class="form-label" for="s-size">Max Upload File Size (in bytes)</label>
              <input type="number" id="s-size" class="form-control" required>
            </div>
            <div class="form-group">
              <label class="form-label" for="s-types">Allowed Extensions (comma separated)</label>
              <input type="text" id="s-types" class="form-control" required>
            </div>
          </div>
          <div class="form-row-grid">
            <div class="form-group">
              <label class="form-label" for="s-timeout">Session Expiration (seconds)</label>
              <input type="number" id="s-timeout" class="form-control" required>
            </div>
            <div class="form-group">
              <label class="form-label" for="s-archive">Auto Archive threshold (days)</label>
              <input type="number" id="s-archive" class="form-control" required>
            </div>
          </div>
          <div class="form-group">
            <label class="form-label" for="s-drive">Google Drive Root Folder ID</label>
            <input type="text" id="s-drive" class="form-control" readonly style="opacity: 0.7;">
          </div>
          
          <button type="submit" class="btn btn-primary" style="margin-top: 1.5rem;">Save Configurations</button>
        </form>
      </div>
    `;

    const res = await API.request('getSettings');
    if (res.success) {
      const s = res.data;
      document.getElementById('s-company').value = s.CompanyName || '';
      document.getElementById('s-logo').value = s.CompanyLogo || '';
      document.getElementById('s-size').value = s.MaxFileSize || '';
      document.getElementById('s-types').value = s.AllowedFileTypes || '';
      document.getElementById('s-timeout').value = s.SessionTimeout || '';
      document.getElementById('s-archive').value = s.AutoArchiveDays || '';
      document.getElementById('s-drive').value = s.DriveFolderID || '';
    }

    document.getElementById('settings-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      
      const settings = {
        CompanyName: document.getElementById('s-company').value.trim(),
        CompanyLogo: document.getElementById('s-logo').value.trim(),
        MaxFileSize: document.getElementById('s-size').value,
        AllowedFileTypes: document.getElementById('s-types').value.trim().toLowerCase(),
        SessionTimeout: document.getElementById('s-timeout').value,
        AutoArchiveDays: document.getElementById('s-archive').value
      };

      const btn = e.target.querySelector('button[type="submit"]');
      btn.disabled = true;
      btn.innerText = 'Saving...';

      const updateRes = await API.request('updateSettings', { settings });
      if (updateRes.success) {
        Toast.show('Global configurations updated successfully', 'success');
        
        // Refresh UI brand header & page title
        document.getElementById('sidebar-company-name').innerText = settings.CompanyName;
        document.getElementById('sidebar-logo').src = settings.CompanyLogo;
        document.title = `${settings.CompanyName} powered by LedgerSarthi`;
        
        if (window.App) {
          window.App.settings = {
            CompanyName: settings.CompanyName,
            CompanyLogo: settings.CompanyLogo
          };
        }
      } else {
        Toast.show(updateRes.message || 'Configuration save failed', 'error');
      }
      btn.disabled = false;
      btn.innerText = 'Save Configurations';
    });
  },

  // --- MONTHLY CYCLE MANAGEMENT SCREEN ---
  async renderMonthlyCycle(container) {
    const now = new Date();
    const currentMonth = now.getMonth() + 1;
    const currentYear = now.getFullYear();

    container.innerHTML = `
      <div class="glass-card" style="margin-bottom: 1.5rem;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5rem; flex-wrap: wrap; gap: 1rem;">
          <div>
            <h2>Monthly Cycle Management</h2>
            <p style="color: var(--text-secondary); font-size: 0.8125rem; margin-top: 0.25rem;">
              Automatically create pending ledger records for all active vendors at the start of each billing cycle.
            </p>
          </div>
        </div>

        <!-- Cycle Status Card -->
        <div class="glass-card" id="cycle-status-card" style="margin-bottom: 1.5rem; border: 1px solid var(--border-color); position: relative; overflow: hidden;">
          <div style="display: flex; align-items: center; gap: 1rem; margin-bottom: 1rem;">
            <div id="cycle-status-indicator" style="width: 12px; height: 12px; border-radius: 50%; flex-shrink: 0;"></div>
            <div>
              <div id="cycle-status-title" style="font-weight: 600; font-size: 1.125rem;">Loading...</div>
              <div id="cycle-status-subtitle" style="font-size: 0.8125rem; color: var(--text-secondary);"></div>
            </div>
          </div>
          <div id="cycle-status-details" style="display: none;">
            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(120px, 1fr)); gap: 1rem; margin-top: 1rem; padding-top: 1rem; border-top: 1px solid var(--border-color);" class="responsive-grid">
              <div style="text-align: center;">
                <div style="font-size: 1.5rem; font-weight: 700; color: var(--color-warning);" id="cs-pending">0</div>
                <div style="font-size: 0.75rem; color: var(--text-muted);">Pending</div>
              </div>
              <div style="text-align: center;">
                <div style="font-size: 1.5rem; font-weight: 700; color: var(--color-primary);" id="cs-uploaded">0</div>
                <div style="font-size: 0.75rem; color: var(--text-muted);">Uploaded</div>
              </div>
              <div style="text-align: center;">
                <div style="font-size: 1.5rem; font-weight: 700; color: var(--color-success);" id="cs-verified">0</div>
                <div style="font-size: 0.75rem; color: var(--text-muted);">Verified</div>
              </div>
              <div style="text-align: center;">
                <div style="font-size: 1.5rem; font-weight: 700; color: var(--color-error);" id="cs-rejected">0</div>
                <div style="font-size: 0.75rem; color: var(--text-muted);">Rejected</div>
              </div>
              <div style="text-align: center;">
                <div style="font-size: 1.5rem; font-weight: 700; color: #f59e0b;" id="cs-correction">0</div>
                <div style="font-size: 0.75rem; color: var(--text-muted);">Correction</div>
              </div>
              <div style="text-align: center;">
                <div style="font-size: 1.5rem; font-weight: 700; color: var(--text-muted);" id="cs-nosubmission">0</div>
                <div style="font-size: 0.75rem; color: var(--text-muted);">No Submission</div>
              </div>
            </div>
          </div>
        </div>

        <!-- Manual Cycle Execution Controls -->
        <div class="glass-card" style="border: 1px solid var(--border-color);">
          <h3 style="margin-bottom: 0.5rem;">Execute Monthly Cycle</h3>
          <p style="color: var(--text-secondary); font-size: 0.8125rem; margin-bottom: 1.5rem;">
            Manually trigger a cycle for a specific month. This will create "Pending" ledger entries for all active vendors who have not yet submitted.
          </p>

          <div style="display: grid; grid-template-columns: 1fr 1fr 1.5fr 1.5fr; gap: 1rem; align-items: end;" class="responsive-grid">
            <div>
              <label class="form-label" for="cycle-month">Month</label>
              <select id="cycle-month" class="form-control">
                ${Array.from({ length: 12 }, (_, i) => `<option value="${i + 1}" ${i + 1 === currentMonth ? 'selected' : ''}>${Format.month(i + 1)}</option>`).join('')}
              </select>
            </div>
            <div>
              <label class="form-label" for="cycle-year">Year</label>
              <select id="cycle-year" class="form-control">
                <option value="${currentYear}" selected>${currentYear}</option>
                <option value="${currentYear + 1}">${currentYear + 1}</option>
              </select>
            </div>
            <div>
              <button class="btn btn-primary" id="run-cycle-btn" style="width: 100%;">
                <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z"></path><path d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                Run Cycle
              </button>
            </div>
            <div>
              <button class="btn btn-secondary" id="force-run-cycle-btn" style="width: 100%;" title="Override and re-run even if cycle was already executed">
                <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"></path></svg>
                Force Re-Run
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Execution Results Card -->
      <div class="glass-card" id="cycle-results-card" style="display: none;">
        <h3>Cycle Execution Results</h3>
        <div id="cycle-results-content"></div>
      </div>

      <!-- Setup Instructions -->
      <div class="glass-card" style="border: 1px solid rgba(59, 130, 246, 0.2);">
        <div style="display: flex; align-items: center; gap: 0.75rem; margin-bottom: 1rem;">
          <svg width="20" height="20" fill="none" stroke="#3b82f6" stroke-width="2" viewBox="0 0 24 24"><path d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
          <h4 style="color: #3b82f6;">Automated Trigger Setup</h4>
        </div>
        <p style="color: var(--text-secondary); font-size: 0.875rem; line-height: 1.6;">
          To enable automatic monthly cycle execution on the <strong>1st of every month</strong>, run the function 
          <code style="background: var(--surface-color); padding: 0.125rem 0.5rem; border-radius: 4px; font-size: 0.8125rem;">setupMonthlyCycleTrigger()</code> 
          once from the Google Apps Script Editor. The trigger will fire automatically at <strong>~1:00 AM</strong> on the 1st of each month, creating pending records and sending notifications to all active vendors.
        </p>
      </div>
    `;

    // Load current cycle status
    const loadStatus = async (m, y) => {
      try {
        const res = await API.request('getCycleStatus', { month: parseInt(m), year: parseInt(y) });
        if (res.success) {
          const indicator = document.getElementById('cycle-status-indicator');
          const title = document.getElementById('cycle-status-title');
          const subtitle = document.getElementById('cycle-status-subtitle');
          const details = document.getElementById('cycle-status-details');

          if (res.isCycleRun) {
            indicator.style.background = '#10b981';
            indicator.style.boxShadow = '0 0 8px rgba(16, 185, 129, 0.5)';
            title.innerText = `${res.monthName} ${res.year} — Cycle Executed ✓`;
            subtitle.innerText = `Last run: ${Format.date(res.lastRunDate)} • ${res.totalActiveVendors} active vendors`;
          } else {
            indicator.style.background = '#f59e0b';
            indicator.style.boxShadow = '0 0 8px rgba(245, 158, 11, 0.5)';
            title.innerText = `${res.monthName} ${res.year} — Cycle Not Executed`;
            subtitle.innerText = `${res.totalActiveVendors} active vendors awaiting cycle initialization`;
          }

          // Update stats
          details.style.display = 'block';
          document.getElementById('cs-pending').innerText = res.stats.pending;
          document.getElementById('cs-uploaded').innerText = res.stats.uploaded;
          document.getElementById('cs-verified').innerText = res.stats.verified;
          document.getElementById('cs-rejected').innerText = res.stats.rejected;
          document.getElementById('cs-correction').innerText = res.stats.correctionRequired;
          document.getElementById('cs-nosubmission').innerText = res.stats.noSubmission;
        }
      } catch (err) {
        console.error('Failed to load cycle status:', err);
      }
    };

    // Initial load
    loadStatus(currentMonth, currentYear);

    // Refresh status when month/year changes
    const refreshStatus = () => {
      const m = document.getElementById('cycle-month').value;
      const y = document.getElementById('cycle-year').value;
      loadStatus(m, y);
    };
    document.getElementById('cycle-month').addEventListener('change', refreshStatus);
    document.getElementById('cycle-year').addEventListener('change', refreshStatus);

    // Show execution results
    const showResults = (result) => {
      const card = document.getElementById('cycle-results-card');
      const content = document.getElementById('cycle-results-content');
      card.style.display = 'block';

      if (result.success) {
        content.innerHTML = `
          <div style="margin-top: 1rem; padding: 1rem; border-radius: 8px; background: rgba(16, 185, 129, 0.1); border: 1px solid rgba(16, 185, 129, 0.3);">
            <div style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.75rem;">
              <svg width="20" height="20" fill="none" stroke="#10b981" stroke-width="2" viewBox="0 0 24 24"><path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
              <strong style="color: var(--color-success);">${result.message}</strong>
            </div>
            <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 1rem; margin-bottom: 1rem;" class="responsive-grid">
              <div style="text-align: center; padding: 0.75rem; background: var(--surface-color); border-radius: 6px;">
                <div style="font-size: 1.5rem; font-weight: 700;">${result.totalActiveVendors}</div>
                <div style="font-size: 0.75rem; color: var(--text-muted);">Active Vendors</div>
              </div>
              <div style="text-align: center; padding: 0.75rem; background: var(--surface-color); border-radius: 6px;">
                <div style="font-size: 1.5rem; font-weight: 700; color: var(--color-warning);">${result.created}</div>
                <div style="font-size: 0.75rem; color: var(--text-muted);">Records Created</div>
              </div>
              <div style="text-align: center; padding: 0.75rem; background: var(--surface-color); border-radius: 6px;">
                <div style="font-size: 1.5rem; font-weight: 700; color: var(--text-secondary);">${result.skipped}</div>
                <div style="font-size: 0.75rem; color: var(--text-muted);">Already Submitted</div>
              </div>
            </div>
            ${result.pendingVendors && result.pendingVendors.length > 0 ? `
              <div style="font-size: 0.8125rem; color: var(--text-secondary);">
                <strong>Pending vendors:</strong> ${result.pendingVendors.join(', ')}
              </div>
            ` : ''}
            <div style="font-size: 0.75rem; color: var(--text-muted); margin-top: 0.5rem;">Executed at: ${Format.date(result.executedAt)}</div>
          </div>
        `;
      } else {
        const isAlreadyRun = result.alreadyRun;
        content.innerHTML = `
          <div style="margin-top: 1rem; padding: 1rem; border-radius: 8px; background: rgba(${isAlreadyRun ? '245, 158, 11' : '239, 68, 68'}, 0.1); border: 1px solid rgba(${isAlreadyRun ? '245, 158, 11' : '239, 68, 68'}, 0.3);">
            <div style="display: flex; align-items: center; gap: 0.5rem;">
              <svg width="20" height="20" fill="none" stroke="${isAlreadyRun ? '#f59e0b' : '#ef4444'}" stroke-width="2" viewBox="0 0 24 24"><path d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path></svg>
              <strong style="color: ${isAlreadyRun ? '#f59e0b' : 'var(--color-error)'};">${result.message}</strong>
            </div>
            ${isAlreadyRun ? `<p style="font-size: 0.8125rem; color: var(--text-secondary); margin-top: 0.5rem;">Use the <strong>"Force Re-Run"</strong> button if you need to re-execute this cycle.</p>` : ''}
          </div>
        `;
      }

      // Smooth scroll to results
      card.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    };

    // Run Cycle Button
    document.getElementById('run-cycle-btn').addEventListener('click', () => {
      const month = document.getElementById('cycle-month').value;
      const year = document.getElementById('cycle-year').value;
      const monthName = Format.month(parseInt(month));

      App.confirm(
        'Execute Monthly Cycle',
        `Are you sure you want to run the monthly cycle for ${monthName} ${year}? This will create "Pending" ledger entries for all active vendors who haven't yet submitted.`,
        async () => {
          const btn = document.getElementById('run-cycle-btn');
          btn.disabled = true;
          btn.innerHTML = `<div class="spinner" style="width: 16px; height: 16px; border-width: 2px; display: inline-block; margin-right: 0.5rem;"></div> Running...`;

          const res = await API.request('runMonthlyCycle', { month: parseInt(month), year: parseInt(year) });
          showResults(res);
          
          if (res.success) {
            Toast.show('Monthly cycle completed successfully!', 'success');
          } else {
            Toast.show(res.message || 'Cycle execution failed', res.alreadyRun ? 'warning' : 'error');
          }
          
          btn.disabled = false;
          btn.innerHTML = `<svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z"></path><path d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg> Run Cycle`;
          refreshStatus();
        }
      );
    });

    // Force Re-Run Button
    document.getElementById('force-run-cycle-btn').addEventListener('click', () => {
      const month = document.getElementById('cycle-month').value;
      const year = document.getElementById('cycle-year').value;
      const monthName = Format.month(parseInt(month));

      App.confirm(
        'Force Re-Run Monthly Cycle',
        `⚠️ WARNING: This will override the existing cycle execution for ${monthName} ${year} and create new "Pending" entries for vendors who still haven't submitted. Existing records will not be duplicated. Continue?`,
        async () => {
          const btn = document.getElementById('force-run-cycle-btn');
          btn.disabled = true;
          btn.innerHTML = `<div class="spinner" style="width: 16px; height: 16px; border-width: 2px; display: inline-block; margin-right: 0.5rem;"></div> Re-Running...`;

          const res = await API.request('forceRunMonthlyCycle', { month: parseInt(month), year: parseInt(year) });
          showResults(res);

          if (res.success) {
            Toast.show('Monthly cycle force re-run completed!', 'success');
          } else {
            Toast.show(res.message || 'Force re-run failed', 'error');
          }

          btn.disabled = false;
          btn.innerHTML = `<svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"></path></svg> Force Re-Run`;
          refreshStatus();
        }
      );
    });
  },

  // --- ACTIVITY AUDIT LOG RENDERER ---
  async renderActivityLog(container) {
    container.innerHTML = `
      <div class="glass-card">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5rem; flex-wrap: wrap; gap: 1rem;">
          <h2>Security Audit Activity Log</h2>
        </div>

        <div style="display: grid; grid-template-columns: 2fr 1fr 1fr 1fr; gap: 1rem; margin-bottom: 1.5rem;" class="responsive-grid">
          <div class="search-bar" style="width: 100%;">
            <svg width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path></svg>
            <input type="text" id="log-search" class="form-control" placeholder="Search by user, action, description...">
          </div>
          <div>
            <select id="log-role-filter" class="form-control">
              <option value="">All Roles</option>
              <option value="ADMIN">ADMIN</option>
              <option value="VENDOR">VENDOR</option>
            </select>
          </div>
          <div>
            <select id="log-action-filter" class="form-control">
              <option value="">All Actions</option>
              <option value="LOGIN">LOGIN</option>
              <option value="LOGOUT">LOGOUT</option>
              <option value="UPLOAD">UPLOAD</option>
              <option value="VERIFIED">VERIFIED</option>
              <option value="REJECTED">REJECTED</option>
              <option value="CREATE_VENDOR">CREATE_VENDOR</option>
              <option value="UPDATE">UPDATE</option>
              <option value="MONTHLY_CYCLE">MONTHLY_CYCLE</option>
            </select>
          </div>
          <button class="btn btn-secondary" id="log-reset-btn">Reset</button>
        </div>

        <div id="log-table-container">
          <div class="spinner-container"><div class="spinner"></div></div>
        </div>
      </div>
    `;

    let logsList = [];
    let searchVal = '';
    let roleFilter = '';
    let actionFilter = '';

    const renderTable = () => {
      const tableContainer = container.querySelector('#log-table-container');
      if (!tableContainer) return;
      
      let filtered = logsList;
      if (searchVal) {
        const s = searchVal.toLowerCase();
        filtered = filtered.filter(l => 
          l.Username.toLowerCase().includes(s) ||
          l.Action.toLowerCase().includes(s) ||
          l.Details.toLowerCase().includes(s)
        );
      }
      if (roleFilter) filtered = filtered.filter(l => l.Role === roleFilter);
      if (actionFilter) filtered = filtered.filter(l => l.Action === actionFilter);

      if (filtered.length === 0) {
        tableContainer.innerHTML = '<div class="empty-state">No log entries found.</div>';
        return;
      }

      tableContainer.innerHTML = `
        <div class="table-container">
          <table class="data-table">
            <thead>
              <tr>
                <th>Timestamp</th>
                <th>Log ID</th>
                <th>Username</th>
                <th>Role</th>
                <th>Action</th>
                <th>Entity Details</th>
                <th>Client Info</th>
              </tr>
            </thead>
            <tbody>
              ${filtered.map(l => `
                <tr>
                  <td>${Format.date(l.CreatedDate)}</td>
                  <td><code style="font-size: 0.75rem; color: var(--text-muted);">${l.LogID}</code></td>
                  <td><strong>${l.Username}</strong></td>
                  <td><span class="badge ${l.Role === 'ADMIN' ? 'badge-verified' : 'badge-pending'}">${l.Role}</span></td>
                  <td><strong>${l.Action}</strong></td>
                  <td>
                    <div style="font-size: 0.875rem;">${l.Details}</div>
                    <div style="font-size: 0.75rem; color: var(--text-muted);">${l.EntityType} ID: ${l.EntityID || '-'}</div>
                  </td>
                  <td>
                    <div style="font-size: 0.75rem;">IP: ${l.IPAddress || 'Unknown'}</div>
                    <div style="font-size: 0.75rem; color: var(--text-muted); max-width: 180px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;" title="${l.UserAgent}">UA: ${l.UserAgent || 'Unknown'}</div>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      `;
    };

    const loadLogs = async () => {
      const res = await API.request('getActivityLog');
      if (res.success) {
        logsList = res.data;
        renderTable();
      }
    };

    loadLogs();

    document.getElementById('log-search').addEventListener('input', (e) => {
      searchVal = e.target.value.trim();
      renderTable();
    });
    document.getElementById('log-role-filter').addEventListener('change', (e) => {
      roleFilter = e.target.value;
      renderTable();
    });
    document.getElementById('log-action-filter').addEventListener('change', (e) => {
      actionFilter = e.target.value;
      renderTable();
    });
    document.getElementById('log-reset-btn').addEventListener('click', () => {
      document.getElementById('log-search').value = '';
      document.getElementById('log-role-filter').value = '';
      document.getElementById('log-action-filter').value = '';
      searchVal = '';
      roleFilter = '';
      actionFilter = '';
      renderTable();
    });
  }
};
