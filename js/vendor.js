/**
 * vendor.js
 * Vendor Portal Views: Upload Ledgers, History Registry, and Self-Service Dashboard
 */

const VendorPortal = {
  // --- VENDOR DASHBOARD VIEW ---
  async renderDashboard(container) {
    container.innerHTML = `
      <div class="kpi-grid">
        <div class="glass-card kpi-card">
          <div>
            <div class="kpi-title">Total Submissions</div>
            <div class="kpi-value" id="vkpi-total">-</div>
          </div>
          <div class="kpi-icon">
            <svg width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path></svg>
          </div>
        </div>
        <div class="glass-card kpi-card success">
          <div>
            <div class="kpi-title">Verified & Approved</div>
            <div class="kpi-value" id="vkpi-verified">-</div>
          </div>
          <div class="kpi-icon">
            <svg width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
          </div>
        </div>
        <div class="glass-card kpi-card error">
          <div>
            <div class="kpi-title">Rejected Ledgers</div>
            <div class="kpi-value" id="vkpi-rejected">-</div>
          </div>
          <div class="kpi-icon">
            <svg width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
          </div>
        </div>
        <div class="glass-card kpi-card warning">
          <div>
            <div class="kpi-title">Pending Verification</div>
            <div class="kpi-value" id="vkpi-pending">-</div>
          </div>
          <div class="kpi-icon">
            <svg width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
          </div>
        </div>
      </div>

      <!-- Current Month Alert Panel -->
      <div id="compliance-alert-panel" class="glass-card" style="margin-bottom: 1.5rem; display: none; border-color: rgba(239, 68, 68, 0.4); background: rgba(239, 68, 68, 0.05);">
        <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1rem;">
          <div style="display: flex; align-items: center; gap: 1rem;">
            <div style="color: var(--color-error); font-size: 2rem;">&iexcl;</div>
            <div>
              <h3 style="margin: 0; color: var(--text-primary);">Submissions Outstanding</h3>
              <p style="margin: 0.25rem 0 0; font-size: 0.875rem; color: var(--text-secondary);" id="compliance-text">You have not submitted the ledger for the current period yet.</p>
            </div>
          </div>
          <a href="#ledger-upload" class="btn btn-primary">Upload Ledger Now</a>
        </div>
      </div>

      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1.5rem;" class="responsive-grid">
        <!-- Profile summary card -->
        <div class="glass-card" style="display: flex; flex-direction: column; justify-content: space-between;">
          <div>
            <h3>Vendor Master Profile</h3>
            <p style="color: var(--text-secondary); font-size: 0.8125rem; margin-bottom: 1.5rem;">Registered company profile data saved in accounts master.</p>
            <div style="display: flex; flex-direction: column; gap: 0.75rem;" id="vprofile-info-grid">
              <div class="spinner-container"><div class="spinner"></div></div>
            </div>
          </div>
          <div style="margin-top: 1.5rem; border-top: 1px solid var(--border-color); padding-top: 1rem;">
            <a href="#profile" class="btn btn-secondary">Update Security Password</a>
          </div>
        </div>

        <!-- Recent Uploads History List -->
        <div class="glass-card" style="display: flex; flex-direction: column;">
          <h3>Recent History</h3>
          <p style="color: var(--text-secondary); font-size: 0.8125rem; margin-bottom: 1.5rem;">Last 5 ledger files submitted for verification review.</p>
          <div style="flex: 1; overflow-y: auto;" id="vprofile-recent-history">
            <div class="spinner-container"><div class="spinner"></div></div>
          </div>
        </div>
      </div>
    `;

    const res = await API.request('getVendorDashboard');
    if (res.success) {
      const d = res.data;
      
      // Fill KPIs safely
      const vkpiTotal = container.querySelector('#vkpi-total');
      if (vkpiTotal) vkpiTotal.innerText = d.kpis.total;
      
      const vkpiVerified = container.querySelector('#vkpi-verified');
      if (vkpiVerified) vkpiVerified.innerText = d.kpis.verified;
      
      const vkpiRejected = container.querySelector('#vkpi-rejected');
      if (vkpiRejected) vkpiRejected.innerText = d.kpis.rejected;
      
      const vkpiPending = container.querySelector('#vkpi-pending');
      if (vkpiPending) vkpiPending.innerText = d.kpis.pending;

      // Handle outstanding monthly submissions indicator safely
      const currentMonth = new Date().getMonth() + 1; // 1-12
      const currentYear = new Date().getFullYear();
      const hasUploadedCurrent = d.submissions && d.submissions.some(s => parseInt(s.Month) === currentMonth && parseInt(s.Year) === currentYear);

      if (!hasUploadedCurrent) {
        const complianceText = container.querySelector('#compliance-text');
        if (complianceText) complianceText.innerText = `You have not submitted the ledger for ${Format.month(currentMonth)} ${currentYear} yet. Please upload it to prevent account suspension.`;
        
        const complianceAlertPanel = container.querySelector('#compliance-alert-panel');
        if (complianceAlertPanel) complianceAlertPanel.style.display = 'block';
      }

      // Render profile card safely
      const profileGrid = container.querySelector('#vprofile-info-grid');
      if (profileGrid && d.vendor) {
        profileGrid.innerHTML = `
          <div style="display: flex; justify-content: space-between;"><span style="color: var(--text-secondary); font-size: 0.875rem;">Company Name:</span> <strong>${d.vendor.VendorName}</strong></div>
          <div style="display: flex; justify-content: space-between;"><span style="color: var(--text-secondary); font-size: 0.875rem;">Vendor Account ID:</span> <strong>${d.vendor.VendorID}</strong></div>
          <div style="display: flex; justify-content: space-between;"><span style="color: var(--text-secondary); font-size: 0.875rem;">Contact Person:</span> <strong>${d.vendor.ContactPerson}</strong></div>
          <div style="display: flex; justify-content: space-between;"><span style="color: var(--text-secondary); font-size: 0.875rem;">GSTIN Number:</span> <strong>${d.vendor.GST || '-'}</strong></div>
          <div style="display: flex; justify-content: space-between;"><span style="color: var(--text-secondary); font-size: 0.875rem;">PAN Number:</span> <strong>${d.vendor.PAN || '-'}</strong></div>
          <div style="display: flex; justify-content: space-between;"><span style="color: var(--text-secondary); font-size: 0.875rem;">State:</span> <strong>${d.vendor.State || '-'}</strong></div>
        `;
      }

      // Render recent history list safely
      const histContainer = container.querySelector('#vprofile-recent-history');
      if (histContainer && d.submissions) {
        if (d.submissions.length === 0) {
          histContainer.innerHTML = '<div class="empty-state" style="padding: 1.5rem;">No ledgers uploaded yet.</div>';
        } else {
          histContainer.innerHTML = d.submissions.slice(0, 5).map(s => `
            <div style="display: flex; justify-content: space-between; align-items: center; padding: 0.75rem 0; border-bottom: 1px solid var(--border-color);">
              <div>
                <div style="font-weight: 500; font-size: 0.875rem;">${Format.month(s.Month)} ${s.Year}</div>
                <div style="font-size: 0.75rem; color: var(--text-muted);">${s.FileName} (v${s.Version})</div>
              </div>
              <div>
                <span class="badge badge-${s.Status.toLowerCase().replace(' ', '-')}">${s.Status}</span>
              </div>
            </div>
          `).join('');
        }
      }
    }
  },

  // --- UPLOAD LEDGER FORM VIEW ---
  async renderUpload(container) {
    container.innerHTML = `
      <div class="glass-card" style="max-width: 600px; margin: 0 auto;">
        <h2>Submit Monthly Financial Ledger</h2>
        <p style="color: var(--text-secondary); font-size: 0.8125rem; margin-bottom: 1.5rem;">Submit your monthly accounting ledgers to the Accounts team for verification and approval.</p>
        
        <form id="upload-ledger-form">
          <div class="form-row-grid" style="margin-bottom: 1rem;">
            <div class="form-group">
              <label class="form-label" for="u-month">Ledger Month *</label>
              <select id="u-month" class="form-control" required>
                ${Array.from({ length: 12 }, (_, i) => {
                  const m = i + 1;
                  const isCurrent = m === (new Date().getMonth() + 1) ? 'selected' : '';
                  return `<option value="${m}" ${isCurrent}>${Format.month(m)}</option>`;
                }).join('')}
              </select>
            </div>
            <div class="form-group">
              <label class="form-label" for="u-year">Ledger Year *</label>
              <select id="u-year" class="form-control" required>
                <option value="2026" selected>2026</option>
                <option value="2027">2027</option>
              </select>
            </div>
          </div>

          <!-- File Upload Drop Zone -->
          <div class="form-group">
            <label class="form-label">Ledger Document *</label>
            <div class="upload-dropzone" id="dropzone">
              <svg width="40" height="40" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24" style="color: var(--text-muted); margin-bottom: 1rem;"><path d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"></path></svg>
              <div style="font-weight: 500;">Drag and drop file here</div>
              <div style="font-size: 0.75rem; color: var(--text-muted); margin: 0.25rem 0 0.75rem;">Only PDF, XLS, XLSX files are supported</div>
              <button type="button" class="btn btn-secondary btn-sm" id="browse-btn">Browse Files</button>
              <input type="file" id="ledger-file-input" style="display: none;" accept=".pdf,.xls,.xlsx">
            </div>
            <div id="file-info-panel" class="glass-card" style="display: none; padding: 0.75rem; margin-top: 1rem; align-items: center; justify-content: space-between;">
              <div>
                <div style="font-weight: 500; font-size: 0.875rem;" id="selected-file-name">filename.pdf</div>
                <div style="font-size: 0.75rem; color: var(--text-muted);" id="selected-file-size">1.2 MB</div>
              </div>
              <button type="button" class="btn btn-danger btn-sm btn-icon-only" id="remove-file-btn">&times;</button>
            </div>
          </div>

          <!-- Version Overwrite Indicator -->
          <div id="version-warning-banner" class="glass-card" style="display: none; border-color: rgba(245, 158, 11, 0.4); background: rgba(245, 158, 11, 0.05); padding: 0.75rem; margin-bottom: 1.5rem;">
            <div style="display: flex; gap: 0.5rem; align-items: center;">
              <span style="color: var(--color-warning); font-weight: 600;">Attention:</span>
              <span style="font-size: 0.8125rem; color: var(--text-secondary);" id="version-warning-text">A ledger already exists for this period. Uploading will increment version to v2.</span>
            </div>
          </div>

          <button type="submit" class="btn btn-primary" style="width: 100%; margin-top: 1.5rem;" id="upload-submit-btn" disabled>
            Submit Ledger File
          </button>
        </form>
      </div>
    `;

    // References
    const dropzone = document.getElementById('dropzone');
    const fileInput = document.getElementById('ledger-file-input');
    const browseBtn = document.getElementById('browse-btn');
    const removeBtn = document.getElementById('remove-file-btn');
    const fileInfo = document.getElementById('file-info-panel');
    const submitBtn = document.getElementById('upload-submit-btn');
    const versionWarning = document.getElementById('version-warning-banner');

    let selectedFile = null;

    // Check version availability
    const checkSubmissionExists = async () => {
      const month = document.getElementById('u-month').value;
      const year = document.getElementById('u-year').value;

      const res = await API.request('checkLedgerExists', { month, year });
      if (res.success && res.exists) {
        document.getElementById('version-warning-text').innerText = `A ledger already exists for ${Format.month(month)} ${year}. Uploading will increment this submission's revision to v${res.nextVersion}.`;
        versionWarning.style.display = 'block';
      } else {
        versionWarning.style.display = 'none';
      }
    };

    // Check on month/year changes
    document.getElementById('u-month').addEventListener('change', checkSubmissionExists);
    document.getElementById('u-year').addEventListener('change', checkSubmissionExists);
    
    // Check initial selection on load
    checkSubmissionExists();

    // Trigger browse file
    browseBtn.addEventListener('click', () => fileInput.click());
    dropzone.addEventListener('click', (e) => {
      if (e.target !== browseBtn) fileInput.click();
    });

    // File Selected handler
    const handleFile = (file) => {
      if (!file) return;

      const allowedTypes = ['.pdf', '.xls', '.xlsx'];
      const ext = file.name.substring(file.name.lastIndexOf('.')).toLowerCase();
      
      if (!allowedTypes.includes(ext)) {
        Toast.show('Unsupported file type. Please upload a PDF or Excel sheet.', 'error');
        return;
      }

      // Max file size: 5MB limit
      const maxSize = 5 * 1024 * 1024;
      if (file.size > maxSize) {
        Toast.show('File is too large. Maximum allowed size is 5MB.', 'error');
        return;
      }

      selectedFile = file;
      document.getElementById('selected-file-name').innerText = file.name;
      document.getElementById('selected-file-size').innerText = Format.fileSize(file.size);
      
      fileInfo.style.display = 'flex';
      dropzone.style.display = 'none';
      submitBtn.disabled = false;
    };

    fileInput.addEventListener('change', (e) => handleFile(e.target.files[0]));

    // Drag-n-drop events
    dropzone.addEventListener('dragover', (e) => {
      e.preventDefault();
      dropzone.style.borderColor = 'var(--color-primary)';
      dropzone.style.background = 'rgba(59, 130, 246, 0.05)';
    });

    dropzone.addEventListener('dragleave', (e) => {
      e.preventDefault();
      dropzone.style.borderColor = 'var(--border-color)';
      dropzone.style.background = 'transparent';
    });

    dropzone.addEventListener('drop', (e) => {
      e.preventDefault();
      dropzone.style.borderColor = 'var(--border-color)';
      dropzone.style.background = 'transparent';
      handleFile(e.dataTransfer.files[0]);
    });

    // Remove selected file
    removeBtn.addEventListener('click', () => {
      selectedFile = null;
      fileInput.value = '';
      fileInfo.style.display = 'none';
      dropzone.style.display = 'flex';
      submitBtn.disabled = true;
    });

    // Form Submit (Base64 file parsing)
    document.getElementById('upload-ledger-form').addEventListener('submit', (e) => {
      e.preventDefault();
      if (!selectedFile) return;

      submitBtn.disabled = true;
      submitBtn.innerText = 'Converting file...';

      const reader = new FileReader();
      reader.onload = async () => {
        const base64Content = reader.result.split(',')[1];
        const month = document.getElementById('u-month').value;
        const year = document.getElementById('u-year').value;

        submitBtn.innerText = 'Uploading to Drive (this may take a moment)...';
        
        try {
          const res = await API.request('uploadVendorLedger', {
            month: month,
            year: year,
            fileName: selectedFile.name,
            fileContentBase64: base64Content
          });

          if (res.success) {
            Toast.show('Ledger submitted successfully!', 'success');
            // Redirect to history
            window.location.hash = '#ledger-history';
          } else {
            Toast.show(res.message || 'Upload failed.', 'error');
            submitBtn.disabled = false;
            submitBtn.innerText = 'Submit Ledger File';
          }
        } catch (error) {
          Toast.show('Network error during upload.', 'error');
          submitBtn.disabled = false;
          submitBtn.innerText = 'Submit Ledger File';
        }
      };
      
      reader.onerror = () => {
        Toast.show('Error reading file contents.', 'error');
        submitBtn.disabled = false;
        submitBtn.innerText = 'Submit Ledger File';
      };

      reader.readAsDataURL(selectedFile);
    });
  },

  // --- VENDOR HISTORIC REGISTRY VIEW ---
  async renderHistory(container) {
    container.innerHTML = `
      <div class="glass-card">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5rem; flex-wrap: wrap; gap: 1rem;">
          <h2>Ledger History Log</h2>
          <a href="#ledger-upload" class="btn btn-primary">Submit Ledger</a>
        </div>

        <div style="display: grid; grid-template-columns: 2fr 1fr 1fr; gap: 1rem; margin-bottom: 1.5rem;" class="responsive-grid">
          <div class="search-bar" style="width: 100%;">
            <svg width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path></svg>
            <input type="text" id="hist-search" class="form-control" placeholder="Search by file name...">
          </div>
          <div>
            <select id="hist-status-filter" class="form-control">
              <option value="">All Statuses</option>
              <option value="Uploaded">Uploaded</option>
              <option value="Verified">Verified</option>
              <option value="Rejected">Rejected</option>
              <option value="Correction Required">Correction Required</option>
            </select>
          </div>
          <button class="btn btn-secondary" id="hist-reset-btn">Reset Filters</button>
        </div>

        <div id="history-list-container">
          <div class="spinner-container"><div class="spinner"></div></div>
        </div>
      </div>
    `;

    let historyList = [];
    let searchVal = '';
    let statusFilter = '';

    const renderTable = () => {
      const listContainer = container.querySelector('#history-list-container');
      if (!listContainer) return;
      
      let filtered = historyList;
      if (searchVal) {
        filtered = filtered.filter(h => h.FileName.toLowerCase().includes(searchVal.toLowerCase()));
      }
      if (statusFilter) {
        filtered = filtered.filter(h => h.Status === statusFilter);
      }

      if (filtered.length === 0) {
        listContainer.innerHTML = '<div class="empty-state">No matching history log records found.</div>';
        return;
      }

      listContainer.innerHTML = `
        <div class="table-container">
          <table class="data-table">
            <thead>
              <tr>
                <th>Period</th>
                <th>File details</th>
                <th>Status</th>
                <th>Version</th>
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
                    <div><a href="#" class="preview-file-link" data-url="${l.DriveFileURL}" data-title="${l.FileName}">${l.FileName}</a></div>
                    <div style="font-size: 0.75rem; color: var(--text-muted);">${Format.fileSize(l.FileSize)}</div>
                  </td>
                  <td>
                    <span class="badge badge-${l.Status.toLowerCase().replace(' ', '-')}">${l.Status}</span>
                    ${l.Remarks ? `<div style="font-size: 0.75rem; color: var(--text-muted); margin-top: 0.25rem; max-width: 250px;">Audit Comment: <em>${l.Remarks}</em></div>` : ''}
                  </td>
                  <td>v${l.Version}</td>
                  <td>${Format.date(l.UploadDate)}</td>
                  <td>${l.VerifiedDate ? Format.date(l.VerifiedDate) : '-'}</td>
                  <td style="text-align: right;">
                    <div style="display: inline-flex; gap: 0.5rem;">
                      <button class="btn btn-secondary btn-icon-only preview-ledger-btn" data-url="${l.DriveFileURL}" data-title="${l.FileName}" title="Preview document">
                        <svg width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path><path d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"></path></svg>
                      </button>
                      <a href="${l.DriveFileURL}" target="_blank" class="btn btn-secondary btn-icon-only" title="Download from Google Drive">
                        <svg width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"></path></svg>
                      </a>
                    </div>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      `;

      // Preview Event Handlers
      container.querySelectorAll('.preview-file-link, .preview-ledger-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
          e.preventDefault();
          const url = btn.getAttribute('data-url');
          const title = btn.getAttribute('data-title');
          App.preview(title, url);
        });
      });
    };

    const loadHistory = async () => {
      const res = await API.request('getLedgers');
      if (res.success) {
        historyList = res.data;
        renderTable();
      }
    };

    loadHistory();

    document.getElementById('hist-search').addEventListener('input', (e) => {
      searchVal = e.target.value.trim();
      renderTable();
    });
    document.getElementById('hist-status-filter').addEventListener('change', (e) => {
      statusFilter = e.target.value;
      renderTable();
    });
    document.getElementById('hist-reset-btn').addEventListener('click', () => {
      document.getElementById('hist-search').value = '';
      document.getElementById('hist-status-filter').value = '';
      searchVal = '';
      statusFilter = '';
      renderTable();
    });
  }
};
