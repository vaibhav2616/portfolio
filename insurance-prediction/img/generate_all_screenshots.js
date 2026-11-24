const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const SCREENSHOTS_DIR = __dirname;

// Common Google Sheets CSS and Mock UI components
function getGoogleSheetsBase(options = {}) {
  const {
    activeTab = 'Lead Roster',
    sidebarHtml = '',
    modalHtml = '',
    showMenuDropdown = false,
    highlightCellNote = false,
    sheetType = 'leads'
  } = options;

  let gridContent = '';
  if (sheetType === 'leads') {
    gridContent = `
      <!-- Column Headers -->
      <div class="sheet-row header-row">
        <div class="row-index"></div>
        <div class="col-head" style="width: 50px;">A</div>
        <div class="col-head" style="width: 140px;">B</div>
        <div class="col-head" style="width: 140px;">C</div>
        <div class="col-head" style="width: 170px;">D</div>
        <div class="col-head" style="width: 250px;">E</div>
        <div class="col-head" style="width: 190px;">F</div>
        <div class="col-head highlight-col" style="width: 170px;">G <span class="yamm-tag">YAMM</span></div>
        <div class="col-head" style="width: 230px;">H</div>
      </div>

      <!-- Row 1: Headers -->
      <div class="sheet-row">
        <div class="row-index">1</div>
        <div class="cell header-cell bold" style="width: 50px; text-align: center;">ID</div>
        <div class="cell header-cell bold" style="width: 140px;">First Name</div>
        <div class="cell header-cell bold" style="width: 140px;">Last Name</div>
        <div class="cell header-cell bold" style="width: 170px;">Company</div>
        <div class="cell header-cell bold" style="width: 250px;">Email</div>
        <div class="cell header-cell bold" style="width: 190px;">Job Title</div>
        <div class="cell header-cell bold yamm-col-header" style="width: 170px; text-align: center; background: #e2e8f0; color: #0f172a;">Merge Status</div>
        <div class="cell header-cell bold" style="width: 230px;">Sender Account</div>
      </div>

      <!-- Row 2: Sarah Chen -->
      <div class="sheet-row">
        <div class="row-index">2</div>
        <div class="cell" style="width: 50px; text-align: center;">101</div>
        <div class="cell" style="width: 140px;">Sarah</div>
        <div class="cell" style="width: 140px;">Chen</div>
        <div class="cell" style="width: 170px;">Apex Cloud</div>
        <div class="cell" style="width: 250px;">sarah.chen@apexcloud.io</div>
        <div class="cell" style="width: 190px;">VP of Engineering</div>
        <div class="cell status-badge-cell" style="width: 170px; background: #27ae60; color: #ffffff; font-weight: bold; text-align: center;">EMAIL_OPENED</div>
        <div class="cell" style="width: 230px; color: #475569;">sarah.outreach@enterprise.io</div>
      </div>

      <!-- Row 3: David Miller -->
      <div class="sheet-row">
        <div class="row-index">3</div>
        <div class="cell" style="width: 50px; text-align: center;">102</div>
        <div class="cell" style="width: 140px;">David</div>
        <div class="cell" style="width: 140px;">Miller</div>
        <div class="cell" style="width: 170px;">Nexa Corp</div>
        <div class="cell" style="width: 250px;">d.miller@nexacorp.com</div>
        <div class="cell" style="width: 190px;">Head of Product</div>
        <div class="cell status-badge-cell" style="width: 170px; background: #ffffff; color: #222222; font-weight: bold; text-align: center; border: 1px solid #e2e8f0;">EMAIL_SENT</div>
        <div class="cell" style="width: 230px; color: #475569;">campaign.alpha@enterprise.io</div>
      </div>

      <!-- Row 4: Elena Rostova -->
      <div class="sheet-row">
        <div class="row-index">4</div>
        <div class="cell" style="width: 50px; text-align: center;">103</div>
        <div class="cell" style="width: 140px;">Elena</div>
        <div class="cell" style="width: 140px;">Rostova</div>
        <div class="cell" style="width: 170px;">FinTech Labs</div>
        <div class="cell" style="width: 250px;">elena@fintechlabs.org</div>
        <div class="cell" style="width: 190px;">Chief Technology Officer</div>
        <div class="cell status-badge-cell ${highlightCellNote ? 'cell-has-note' : ''}" style="width: 170px; background: #27ae60; color: #ffffff; font-weight: bold; text-align: center;">
          EMAIL_CLICKED
          ${highlightCellNote ? `
            <div class="note-indicator"></div>
            <div class="note-tooltip">
              <div class="note-title">Merge Status Metadata</div>
              <div class="note-line"><b>Status:</b> EMAIL_CLICKED</div>
              <div class="note-line"><b>Timestamp:</b> 2026-11-24T09:14:22Z</div>
              <div class="note-line"><b>Track ID:</b> trk_8f90a2b47c91e01</div>
              <div class="note-line"><b>Account:</b> team.outreach@enterprise.io</div>
              <div class="note-line"><b>Details:</b> Click tracked via Web App</div>
            </div>
          ` : ''}
        </div>
        <div class="cell" style="width: 230px; color: #475569;">team.outreach@enterprise.io</div>
      </div>

      <!-- Row 5: Marcus Vance -->
      <div class="sheet-row">
        <div class="row-index">5</div>
        <div class="cell" style="width: 50px; text-align: center;">104</div>
        <div class="cell" style="width: 140px;">Marcus</div>
        <div class="cell" style="width: 140px;">Vance</div>
        <div class="cell" style="width: 170px;">Horizon AI</div>
        <div class="cell" style="width: 250px;">marcus@horizonai.co</div>
        <div class="cell" style="width: 190px;">Director of Growth</div>
        <div class="cell status-badge-cell" style="width: 170px; background: #2980b9; color: #ffffff; font-weight: bold; text-align: center;">EMAIL_RESPONDED</div>
        <div class="cell" style="width: 230px; color: #475569;">marcus.partner@enterprise.io</div>
      </div>

      <!-- Row 6: Priya Patel (Bounced) -->
      <div class="sheet-row">
        <div class="row-index">6</div>
        <div class="cell" style="width: 50px; text-align: center;">105</div>
        <div class="cell" style="width: 140px;">Priya</div>
        <div class="cell" style="width: 140px;">Patel</div>
        <div class="cell" style="width: 170px;">Quantum Scale</div>
        <div class="cell" style="width: 250px;">priya.p@quantumscale.invalid</div>
        <div class="cell" style="width: 190px;">Principal Architect</div>
        <div class="cell status-badge-cell" style="width: 170px; background: #e74c3c; color: #ffffff; font-weight: bold; text-align: center;">BOUNCED</div>
        <div class="cell" style="width: 230px; color: #475569;">sarah.outreach@enterprise.io</div>
      </div>

      <!-- Row 7: Liam Thompson -->
      <div class="sheet-row">
        <div class="row-index">7</div>
        <div class="cell" style="width: 50px; text-align: center;">106</div>
        <div class="cell" style="width: 140px;">Liam</div>
        <div class="cell" style="width: 140px;">Thompson</div>
        <div class="cell" style="width: 170px;">BlueWave Cloud</div>
        <div class="cell" style="width: 250px;">liam.t@bluewave.com</div>
        <div class="cell" style="width: 190px;">Operations Director</div>
        <div class="cell status-badge-cell" style="width: 170px; background: #27ae60; color: #ffffff; font-weight: bold; text-align: center;">EMAIL_OPENED</div>
        <div class="cell" style="width: 230px; color: #475569;">campaign.alpha@enterprise.io</div>
      </div>

      <!-- Row 8: Chloe Dubois -->
      <div class="sheet-row">
        <div class="row-index">8</div>
        <div class="cell" style="width: 50px; text-align: center;">107</div>
        <div class="cell" style="width: 140px;">Chloe</div>
        <div class="cell" style="width: 140px;">Dubois</div>
        <div class="cell" style="width: 170px;">Aurora Media</div>
        <div class="cell" style="width: 250px;">chloe.d@auroramedia.fr</div>
        <div class="cell" style="width: 190px;">Global Marketing Lead</div>
        <div class="cell status-badge-cell" style="width: 170px; background: #ffffff; color: #222222; font-weight: bold; text-align: center; border: 1px solid #e2e8f0;">EMAIL_SENT</div>
        <div class="cell" style="width: 230px; color: #475569;">team.outreach@enterprise.io</div>
      </div>

      <!-- Row 9: Alexander Wright -->
      <div class="sheet-row">
        <div class="row-index">9</div>
        <div class="cell" style="width: 50px; text-align: center;">108</div>
        <div class="cell" style="width: 140px;">Alexander</div>
        <div class="cell" style="width: 140px;">Wright</div>
        <div class="cell" style="width: 170px;">Vertex Health</div>
        <div class="cell" style="width: 250px;">alex@vertexhealth.com</div>
        <div class="cell" style="width: 190px;">Chief Medical Officer</div>
        <div class="cell status-badge-cell" style="width: 170px; background: #27ae60; color: #ffffff; font-weight: bold; text-align: center;">EMAIL_CLICKED</div>
        <div class="cell" style="width: 230px; color: #475569;">marcus.partner@enterprise.io</div>
      </div>

      <!-- Row 10: Sophia Kim -->
      <div class="sheet-row">
        <div class="row-index">10</div>
        <div class="cell" style="width: 50px; text-align: center;">109</div>
        <div class="cell" style="width: 140px;">Sophia</div>
        <div class="cell" style="width: 140px;">Kim</div>
        <div class="cell" style="width: 170px;">Zenith Dynamics</div>
        <div class="cell" style="width: 250px;">s.kim@zenithdyn.com</div>
        <div class="cell" style="width: 190px;">VP of Infrastructure</div>
        <div class="cell" style="width: 170px; text-align: center; color: #94a3b8; font-style: italic;">Pending</div>
        <div class="cell" style="width: 230px; color: #94a3b8;">Pending (Auto-Rotate)</div>
      </div>

      <!-- Row 11: James Becker -->
      <div class="sheet-row">
        <div class="row-index">11</div>
        <div class="cell" style="width: 50px; text-align: center;">110</div>
        <div class="cell" style="width: 140px;">James</div>
        <div class="cell" style="width: 140px;">Becker</div>
        <div class="cell" style="width: 170px;">Solis Energy</div>
        <div class="cell" style="width: 250px;">james.becker@solis.de</div>
        <div class="cell" style="width: 190px;">Engineering Director</div>
        <div class="cell" style="width: 170px; text-align: center; color: #94a3b8; font-style: italic;">Pending</div>
        <div class="cell" style="width: 230px; color: #94a3b8;">Pending (Auto-Rotate)</div>
      </div>

      <!-- Additional empty / pending rows -->
      ${Array.from({ length: 12 }, (_, i) => `
        <div class="sheet-row">
          <div class="row-index">${12 + i}</div>
          <div class="cell" style="width: 50px;"></div>
          <div class="cell" style="width: 140px;"></div>
          <div class="cell" style="width: 140px;"></div>
          <div class="cell" style="width: 170px;"></div>
          <div class="cell" style="width: 250px;"></div>
          <div class="cell" style="width: 190px;"></div>
          <div class="cell" style="width: 170px;"></div>
          <div class="cell" style="width: 230px;"></div>
        </div>
      `).join('')}
    `;
  } else if (sheetType === 'dashboard') {
    gridContent = `
      <div class="dashboard-banner">
        <div class="dash-title">⚡ SHEETMERGE V2 CAMPAIGN INTELLIGENCE</div>
        <div class="dash-subtitle">Data Source: "Lead Roster"  |  Last Synced: Today, 1:20 PM  |  Unified Status Tracking Active (Coexisting with YAMM)</div>
      </div>

      <div class="kpi-grid">
        <div class="kpi-card">
          <div class="kpi-label">TOTAL LEADS</div>
          <div class="kpi-value" style="color: #0f172a;">250</div>
          <div class="kpi-sub">Across 1 Active Sheet</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">DELIVERED (SENT)</div>
          <div class="kpi-value" style="color: #166534;">50</div>
          <div class="kpi-sub">100% of Daily Target</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">UNIQUE OPENS</div>
          <div class="kpi-value" style="color: #1e40af;">34</div>
          <div class="kpi-sub">68.0% Open Rate</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">LINK CLICKS</div>
          <div class="kpi-value" style="color: #6b21a8;">18</div>
          <div class="kpi-sub">36.0% Click-to-Open</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">POSITIVE REPLIES</div>
          <div class="kpi-value" style="color: #065f46;">6</div>
          <div class="kpi-sub">12.0% Conversion</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">BOUNCES & BLOCKS</div>
          <div class="kpi-value" style="color: #991b1b;">1</div>
          <div class="kpi-sub">0.4% Hard Bounce Rate</div>
        </div>
      </div>

      <div class="charts-row">
        <div class="chart-box">
          <div class="chart-header">
            <span class="chart-title">📈 Campaign Engagement Pipeline (Funnel)</span>
            <span class="badge-pill">Real-time</span>
          </div>
          <div class="funnel-container">
            <div class="funnel-bar" style="width: 100%; background: #3b82f6;"><span>1. Total Leads: 250</span><b>100%</b></div>
            <div class="funnel-bar" style="width: 20%; background: #2563eb;"><span>2. Delivered: 50</span><b>20.0%</b></div>
            <div class="funnel-bar" style="width: 13.6%; background: #10b981;"><span>3. Opened: 34</span><b>68.0% of Sent</b></div>
            <div class="funnel-bar" style="width: 7.2%; background: #8b5cf6;"><span>4. Clicked: 18</span><b>36.0% of Sent</b></div>
            <div class="funnel-bar" style="width: 2.4%; background: #059669;"><span>5. Positive Reply: 6</span><b>12.0% of Sent</b></div>
          </div>
        </div>

        <div class="chart-box">
          <div class="chart-header">
            <span class="chart-title">📊 Lead Status Distribution</span>
            <span class="badge-pill">Unified Merge Status</span>
          </div>
          <div class="pie-container">
            <div class="donut-chart">
              <div class="donut-center">
                <span class="donut-num">250</span>
                <span class="donut-sub">Contacts</span>
              </div>
            </div>
            <div class="donut-legend">
              <div class="leg-item"><span class="dot" style="background: #27ae60;"></span> Opened / Clicked (34)</div>
              <div class="leg-item"><span class="dot" style="background: #3b82f6;"></span> Sent Delivered (16)</div>
              <div class="leg-item"><span class="dot" style="background: #cbd5e1;"></span> Pending Leads (199)</div>
              <div class="leg-item"><span class="dot" style="background: #e74c3c;"></span> Bounced / Blocked (1)</div>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Google Sheets - SheetMerge Professional v2.0</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif;
      background: #f8fafc;
      color: #0f172a;
      width: 1920px;
      height: 1080px;
      overflow: hidden;
      display: flex;
      flex-direction: column;
    }

    /* Google Sheets Top Chrome */
    .gs-topbar {
      height: 64px;
      background: #ffffff;
      border-bottom: 1px solid #e2e8f0;
      display: flex;
      align-items: center;
      padding: 0 16px;
      gap: 16px;
    }
    .gs-logo-icon {
      width: 38px;
      height: 38px;
      background: #0f9d58;
      border-radius: 6px;
      display: flex;
      align-items: center;
      justify-content: center;
      color: white;
      font-weight: 900;
      font-size: 20px;
      box-shadow: 0 2px 4px rgba(15,157,88,0.2);
    }
    .gs-header-info {
      display: flex;
      flex-direction: column;
      gap: 2px;
    }
    .gs-doc-title {
      font-size: 18px;
      font-weight: 600;
      color: #1e293b;
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .gs-star { color: #f59e0b; font-size: 15px; cursor: pointer; }
    .gs-menu-bar {
      display: flex;
      gap: 18px;
      font-size: 13px;
      color: #475569;
      position: relative;
    }
    .gs-menu-item { cursor: pointer; padding: 2px 4px; border-radius: 4px; }
    .gs-menu-item:hover, .gs-menu-item.active { background: #f1f5f9; color: #0f172a; }
    .gs-menu-item.sheetmerge-brand {
      color: #2563eb;
      font-weight: 700;
      background: #eff6ff;
      border: 1px solid #bfdbfe;
      padding: 2px 8px;
      border-radius: 4px;
    }

    /* Menu Dropdown Mockup */
    .gs-dropdown {
      position: absolute;
      top: 24px;
      left: 360px;
      background: #ffffff;
      border: 1px solid #cbd5e1;
      border-radius: 8px;
      box-shadow: 0 10px 25px rgba(0,0,0,0.15);
      width: 290px;
      z-index: 1000;
      padding: 6px 0;
    }
    .gs-dropdown-item {
      padding: 8px 16px;
      font-size: 13px;
      color: #1e293b;
      display: flex;
      align-items: center;
      justify-content: space-between;
      cursor: pointer;
    }
    .gs-dropdown-item:hover { background: #f1f5f9; color: #2563eb; }
    .gs-dropdown-divider { height: 1px; background: #e2e8f0; margin: 4px 0; }
    .gs-badge-green { font-size: 10px; background: #dcfce7; color: #166534; padding: 2px 6px; border-radius: 4px; font-weight: 600; }

    .gs-top-right {
      margin-left: auto;
      display: flex;
      align-items: center;
      gap: 14px;
    }
    .share-btn {
      background: #c2e7ff;
      color: #001d35;
      font-weight: 600;
      font-size: 13px;
      padding: 8px 18px;
      border-radius: 20px;
      border: none;
      display: flex;
      align-items: center;
      gap: 6px;
    }
    .user-avatar {
      width: 34px;
      height: 34px;
      border-radius: 50%;
      background: #6366f1;
      color: white;
      font-weight: 700;
      font-size: 14px;
      display: flex;
      align-items: center;
      justify-content: center;
      border: 2px solid white;
      box-shadow: 0 1px 3px rgba(0,0,0,0.1);
    }

    /* Sheets Toolbar */
    .gs-toolbar {
      height: 38px;
      background: #edf2f7;
      border-bottom: 1px solid #cbd5e1;
      display: flex;
      align-items: center;
      padding: 0 12px;
      gap: 8px;
      font-size: 13px;
      color: #475569;
    }
    .tb-tool {
      padding: 4px 6px;
      border-radius: 4px;
      cursor: pointer;
    }
    .tb-tool:hover { background: #e2e8f0; }
    .tb-divider { width: 1px; height: 18px; background: #cbd5e1; margin: 0 4px; }
    .tb-font { background: white; padding: 3px 8px; border-radius: 4px; border: 1px solid #cbd5e1; font-size: 12px; }

    /* Formula Bar */
    .gs-formula-bar {
      height: 30px;
      background: white;
      border-bottom: 1px solid #e2e8f0;
      display: flex;
      align-items: center;
      padding: 0 12px;
      gap: 12px;
      font-size: 12px;
      color: #334155;
    }
    .fx-name { font-weight: bold; width: 45px; text-align: center; border-right: 1px solid #e2e8f0; }
    .fx-val { color: #0f172a; font-family: monospace; }

    /* Main Workspace Container */
    .gs-workspace {
      flex: 1;
      display: flex;
      position: relative;
      overflow: hidden;
    }

    /* Grid Area */
    .gs-grid-container {
      flex: 1;
      overflow: auto;
      background: #ffffff;
      position: relative;
    }
    .sheet-row {
      display: flex;
      height: 28px;
      border-bottom: 1px solid #e2e8f0;
    }
    .sheet-row.header-row {
      height: 24px;
      background: #f1f5f9;
      font-size: 11px;
      font-weight: 600;
      color: #64748b;
    }
    .row-index {
      width: 44px;
      min-width: 44px;
      background: #f1f5f9;
      border-right: 1px solid #cbd5e1;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 11px;
      color: #64748b;
      user-select: none;
    }
    .col-head {
      border-right: 1px solid #cbd5e1;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 11px;
      user-select: none;
      position: relative;
    }
    .col-head.highlight-col {
      background: #e0f2fe;
      color: #0369a1;
      font-weight: 700;
    }
    .yamm-tag {
      font-size: 9px;
      background: #0284c7;
      color: white;
      padding: 1px 4px;
      border-radius: 3px;
      margin-left: 4px;
    }
    .cell {
      border-right: 1px solid #e2e8f0;
      padding: 0 8px;
      display: flex;
      align-items: center;
      font-size: 12px;
      color: #1e293b;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      position: relative;
    }
    .cell.bold { font-weight: 600; color: #0f172a; }
    .status-badge-cell {
      font-size: 11px;
      letter-spacing: 0.3px;
      box-shadow: inset 0 0 0 1px rgba(0,0,0,0.06);
    }
    .cell-has-note {
      position: relative;
    }
    .note-indicator {
      position: absolute;
      top: 0;
      right: 0;
      width: 0;
      height: 0;
      border-top: 7px solid #2563eb;
      border-left: 7px solid transparent;
    }
    .note-tooltip {
      position: absolute;
      top: 32px;
      left: 20px;
      background: #1e293b;
      color: white;
      border-radius: 6px;
      padding: 10px 14px;
      font-size: 11px;
      box-shadow: 0 10px 25px rgba(0,0,0,0.35);
      z-index: 200;
      min-width: 240px;
      line-height: 1.5;
    }
    .note-title { font-weight: bold; color: #38bdf8; margin-bottom: 4px; border-bottom: 1px solid #334155; padding-bottom: 4px; }
    .note-line { color: #e2e8f0; }

    /* Dashboard Tab Styling */
    .dashboard-banner {
      background: #0f172a;
      color: white;
      padding: 18px 24px;
      margin: 16px;
      border-radius: 12px;
      box-shadow: 0 4px 12px rgba(15,23,42,0.15);
    }
    .dash-title { font-size: 20px; font-weight: 800; letter-spacing: 0.5px; }
    .dash-subtitle { font-size: 12px; color: #94a3b8; margin-top: 4px; }
    .kpi-grid {
      display: grid;
      grid-template-columns: repeat(6, 1fr);
      gap: 16px;
      margin: 0 16px 20px 16px;
    }
    .kpi-card {
      background: white;
      border: 1px solid #cbd5e1;
      border-radius: 10px;
      padding: 16px;
      text-align: center;
      box-shadow: 0 2px 6px rgba(0,0,0,0.03);
    }
    .kpi-label { font-size: 11px; font-weight: 700; color: #64748b; letter-spacing: 0.5px; }
    .kpi-value { font-size: 32px; font-weight: 800; margin: 6px 0; }
    .kpi-sub { font-size: 11px; color: #94a3b8; }
    .charts-row {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 20px;
      margin: 0 16px;
    }
    .chart-box {
      background: white;
      border: 1px solid #cbd5e1;
      border-radius: 12px;
      padding: 20px;
      box-shadow: 0 2px 6px rgba(0,0,0,0.03);
    }
    .chart-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; }
    .chart-title { font-size: 15px; font-weight: 700; color: #1e293b; }
    .badge-pill { font-size: 11px; background: #e0f2fe; color: #0369a1; padding: 3px 8px; border-radius: 12px; font-weight: 600; }
    .funnel-container { display: flex; flex-direction: column; gap: 10px; }
    .funnel-bar {
      height: 38px;
      border-radius: 6px;
      color: white;
      font-size: 13px;
      font-weight: 600;
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0 16px;
      box-shadow: 0 2px 4px rgba(0,0,0,0.1);
    }
    .pie-container { display: flex; align-items: center; justify-content: space-around; height: 230px; }
    .donut-chart {
      width: 170px;
      height: 170px;
      border-radius: 50%;
      background: conic-gradient(#27ae60 0% 14%, #3b82f6 14% 20%, #cbd5e1 20% 99.6%, #e74c3c 99.6% 100%);
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: 0 4px 10px rgba(0,0,0,0.08);
    }
    .donut-center {
      width: 100px;
      height: 100px;
      background: white;
      border-radius: 50%;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
    }
    .donut-num { font-size: 22px; font-weight: 800; color: #0f172a; }
    .donut-sub { font-size: 11px; color: #64748b; }
    .donut-legend { display: flex; flex-direction: column; gap: 10px; font-size: 13px; color: #334155; }
    .leg-item { display: flex; align-items: center; gap: 8px; }
    .dot { width: 12px; height: 12px; border-radius: 3px; }

    /* Bottom Sheet Tab Bar */
    .gs-tabbar {
      height: 34px;
      background: #f1f5f9;
      border-top: 1px solid #cbd5e1;
      display: flex;
      align-items: center;
      padding: 0 12px;
      gap: 8px;
    }
    .tab-item {
      padding: 6px 16px;
      font-size: 12px;
      font-weight: 600;
      color: #475569;
      border-radius: 4px 4px 0 0;
      cursor: pointer;
      display: flex;
      align-items: center;
      gap: 6px;
    }
    .tab-item.active {
      background: white;
      color: #0f9d58;
      border-top: 2px solid #0f9d58;
      box-shadow: 0 -2px 4px rgba(0,0,0,0.03);
    }

    /* Modal Backdrop and Box */
    .modal-backdrop {
      position: absolute;
      top: 0; left: 0; right: 0; bottom: 0;
      background: rgba(15, 23, 42, 0.65);
      backdrop-filter: blur(4px);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 500;
    }
    .modal-window {
      background: #ffffff;
      border-radius: 16px;
      box-shadow: 0 25px 60px rgba(0,0,0,0.35);
      border: 1px solid rgba(255,255,255,0.2);
      overflow: hidden;
      display: flex;
      flex-direction: column;
    }

    /* Sidebar Container */
    .sidebar-panel {
      width: 440px;
      background: #ffffff;
      border-left: 1px solid #cbd5e1;
      box-shadow: -4px 0 20px rgba(0,0,0,0.06);
      z-index: 100;
      overflow-y: auto;
      display: flex;
      flex-direction: column;
    }
  </style>
</head>
<body>

  <!-- Top Google Sheets Bar -->
  <div class="gs-topbar">
    <div class="gs-logo-icon">田</div>
    <div class="gs-header-info">
      <div class="gs-doc-title">
        Q4 Enterprise Outreach & Lead Nurturing <span class="gs-star">★</span>
      </div>
      <div class="gs-menu-bar">
        <span class="gs-menu-item">File</span>
        <span class="gs-menu-item">Edit</span>
        <span class="gs-menu-item">View</span>
        <span class="gs-menu-item">Insert</span>
        <span class="gs-menu-item">Format</span>
        <span class="gs-menu-item">Data</span>
        <span class="gs-menu-item">Tools</span>
        <span class="gs-menu-item">Extensions</span>
        <span class="gs-menu-item sheetmerge-brand ${showMenuDropdown ? 'active' : ''}">⚡ SheetMerge</span>

        ${showMenuDropdown ? `
          <div class="gs-dropdown">
            <div class="gs-dropdown-item"><b>🚀 Launch Mail Merge...</b> <span class="gs-badge-green">50 Daily Limit</span></div>
            <div class="gs-dropdown-item"><b>📊 Open Sidebar Controller</b></div>
            <div class="gs-dropdown-divider"></div>
            <div class="gs-dropdown-item">✨ Synchronize YAMM "Merge Status"</div>
            <div class="gs-dropdown-item">🎯 Sync "Positive Responses" Sheet</div>
            <div class="gs-dropdown-item">🔻 Move Bounced Leads to Bottom</div>
            <div class="gs-dropdown-item">🌟 Build Valid Contacts List</div>
            <div class="gs-dropdown-divider"></div>
            <div class="gs-dropdown-item">📈 View Analytics Dashboard</div>
            <div class="gs-dropdown-item">⚙️ Automation & Accounts Settings</div>
            <div class="gs-dropdown-divider"></div>
            <div class="gs-dropdown-item" style="color: #dc2626;"><b>🛑 Halt Active Mail Merge</b></div>
          </div>
        ` : ''}
      </div>
    </div>
    <div class="gs-top-right">
      <button class="share-btn">🔒 Share</button>
      <div class="user-avatar">VR</div>
    </div>
  </div>

  <!-- Sheets Toolbar -->
  <div class="gs-toolbar">
    <span class="tb-tool">↶</span>
    <span class="tb-tool">↷</span>
    <span class="tb-tool">🖨️</span>
    <span class="tb-tool">100% ▾</span>
    <div class="tb-divider"></div>
    <span class="tb-font">Arial ▾</span>
    <span class="tb-font">10 ▾</span>
    <div class="tb-divider"></div>
    <span class="tb-tool"><b>B</b></span>
    <span class="tb-tool"><i>I</i></span>
    <span class="tb-tool"><s>S</s></span>
    <span class="tb-tool">A ▾</span>
    <span class="tb-tool">🎨 ▾</span>
    <div class="tb-divider"></div>
    <span class="tb-tool">≡ ▾</span>
    <span class="tb-tool">⤓ ▾</span>
    <span class="tb-tool">⊞ ▾</span>
  </div>

  <!-- Formula Bar -->
  <div class="gs-formula-bar">
    <div class="fx-name">G1</div>
    <div class="fx-val">${sheetType === 'dashboard' ? '=COUNTIF(\'Lead Roster\'!G2:G, "*EMAIL_SENT*")' : 'Merge Status'}</div>
  </div>

  <!-- Main Grid & Sidebar Layout -->
  <div class="gs-workspace">
    <div class="gs-grid-container">
      ${gridContent}
    </div>

    ${sidebarHtml ? `
      <div class="sidebar-panel">
        ${sidebarHtml}
      </div>
    ` : ''}

    ${modalHtml ? `
      <div class="modal-backdrop">
        <div class="modal-window">
          ${modalHtml}
        </div>
      </div>
    ` : ''}
  </div>

  <!-- Bottom Sheet Tabs -->
  <div class="gs-tabbar">
    <span class="tab-item ${activeTab === 'Lead Roster' ? 'active' : ''}">📄 Lead Roster</span>
    <span class="tab-item ${activeTab === '📊 SheetMerge Dashboard' ? 'active' : ''}">📊 SheetMerge Dashboard</span>
    <span class="tab-item ${activeTab === '🎯 Positive Responses' ? 'active' : ''}">🎯 Positive Responses</span>
    <span class="tab-item ${activeTab === '✨ Valid Contacts' ? 'active' : ''}">✨ Valid Contacts</span>
    <span class="tab-item" style="color: #94a3b8;">+</span>
  </div>

</body>
</html>
  `;
}

// 1. Build Screenshot 01: Launch Dialog (1920x1080)
function generateDialogScreenshotHtml() {
  const dialogInnerHtml = `
    <div style="width: 780px; max-height: 860px; display: flex; flex-direction: column; font-family: inherit;">
      <!-- Dialog Header -->
      <div style="padding: 20px 24px; background: linear-gradient(135deg, #1e293b 0%, #0f172a 100%); color: white; display: flex; align-items: center; justify-content: space-between;">
        <div style="display: flex; align-items: center; gap: 12px;">
          <div style="width: 36px; height: 36px; background: linear-gradient(135deg, #3b82f6, #6366f1); border-radius: 8px; display: flex; align-items: center; justify-content: center; font-size: 20px;">⚡</div>
          <div>
            <div style="font-size: 18px; font-weight: 700; display: flex; align-items: center; gap: 8px;">
              SheetMerge Mail Merge
              <span style="font-size: 11px; background: rgba(59,130,246,0.3); color: #93c5fd; padding: 2px 8px; border-radius: 12px; font-weight: 600;">v2.0.0</span>
            </div>
            <div style="font-size: 12px; color: #94a3b8;">Single-column YAMM coexistence standard & anti-spam rate limiting</div>
          </div>
        </div>
        <div style="font-size: 20px; color: #94a3b8; cursor: pointer;">✕</div>
      </div>

      <!-- Dialog Body -->
      <div style="padding: 24px; overflow-y: auto; display: flex; flex-direction: column; gap: 20px; background: #f8fafc;">
        <!-- YAMM Status Banner -->
        <div style="background: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 10px; padding: 12px 16px; display: flex; align-items: center; justify-content: space-between;">
          <div style="display: flex; align-items: center; gap: 10px;">
            <span style="font-size: 18px;">✅</span>
            <div>
              <div style="font-size: 13px; font-weight: 700; color: #166534;">YAMM "Merge Status" Column Detected</div>
              <div style="font-size: 11px; color: #15803d;">Updating YAMM's original column directly (EMAIL_SENT, EMAIL_OPENED, BOUNCED) without creating duplicates.</div>
            </div>
          </div>
          <span style="font-size: 11px; background: #22c55e; color: white; padding: 4px 10px; border-radius: 12px; font-weight: 700;">Coexisting</span>
        </div>

        <!-- Draft Selection Card -->
        <div style="background: white; border: 1px solid #e2e8f0; border-radius: 12px; padding: 18px; box-shadow: 0 1px 3px rgba(0,0,0,0.04);">
          <label style="font-size: 13px; font-weight: 700; color: #1e293b; margin-bottom: 8px; display: block;">1. Select Gmail Draft Template</label>
          <div style="display: flex; gap: 10px;">
            <select style="flex: 1; height: 42px; border-radius: 8px; border: 1px solid #cbd5e1; padding: 0 12px; font-size: 13px; font-weight: 500; color: #0f172a; background: #fff;">
              <option selected>Q4 Personalized Intro & Enterprise Demo (Rich HTML + 2 Attachments)</option>
              <option>Follow Up - Technical Architecture Overview</option>
              <option>Executive Roundtable Invitation</option>
            </select>
            <button style="background: #f1f5f9; border: 1px solid #cbd5e1; border-radius: 8px; padding: 0 14px; font-size: 13px; font-weight: 600; color: #475569; cursor: pointer;">↻ Refresh</button>
          </div>

          <!-- Tags Preview Chips -->
          <div style="margin-top: 14px; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 12px;">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
              <span style="font-size: 12px; font-weight: 700; color: #475569;">Detected Merge Tags:</span>
              <span style="font-size: 12px; font-weight: 700; color: #16a34a;">✓ All 3 tags matched in sheet columns</span>
            </div>
            <div style="display: flex; gap: 8px;">
              <span style="background: #dcfce7; color: #166534; border: 1px solid #86efac; padding: 4px 10px; border-radius: 20px; font-size: 11px; font-weight: 600;">{{First Name}} ✓</span>
              <span style="background: #dcfce7; color: #166534; border: 1px solid #86efac; padding: 4px 10px; border-radius: 20px; font-size: 11px; font-weight: 600;">{{Company | your team}} ✓</span>
              <span style="background: #dcfce7; color: #166534; border: 1px solid #86efac; padding: 4px 10px; border-radius: 20px; font-size: 11px; font-weight: 600;">{{Job Title}} ✓</span>
            </div>
          </div>
        </div>

        <!-- Live Carousel Preview -->
        <div style="background: white; border: 1px solid #e2e8f0; border-radius: 12px; padding: 18px; box-shadow: 0 1px 3px rgba(0,0,0,0.04);">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px;">
            <span style="font-size: 13px; font-weight: 700; color: #1e293b;">2. Live Email Preview (Rendered from Row 2)</span>
            <div style="display: flex; gap: 6px;">
              <button style="border: 1px solid #cbd5e1; background: white; border-radius: 4px; padding: 2px 8px; font-size: 12px; cursor: pointer;">◀ Prev</button>
              <span style="font-size: 12px; color: #64748b; font-weight: 600; padding: 2px 4px;">Row 2 of 250</span>
              <button style="border: 1px solid #cbd5e1; background: white; border-radius: 4px; padding: 2px 8px; font-size: 12px; cursor: pointer;">Next ▶</button>
            </div>
          </div>
          <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 14px;">
            <div style="font-size: 12px; color: #64748b; margin-bottom: 4px;"><b>To:</b> Sarah Chen &lt;sarah.chen@apexcloud.io&gt;</div>
            <div style="font-size: 12px; color: #64748b; margin-bottom: 10px;"><b>Subject:</b> Apex Cloud - Scalable Cloud Infrastructure for Q4</div>
            <div style="font-size: 13px; color: #1e293b; line-height: 1.5; background: white; padding: 12px; border-radius: 6px; border: 1px solid #e2e8f0;">
              Hi <b>Sarah</b>,<br><br>
              I noticed your leadership over engineering at <b>Apex Cloud</b>. We built SheetMerge to help technical teams streamline high-volume outreach directly inside Google Sheets while keeping 100% deliverability compliance.<br><br>
              Best regards,<br>
              <b>SheetMerge Enterprise Team</b>
            </div>
          </div>
        </div>

        <!-- Anti-Spam & Delivery Configuration -->
        <div style="background: white; border: 1px solid #e2e8f0; border-radius: 12px; padding: 18px; box-shadow: 0 1px 3px rgba(0,0,0,0.04);">
          <label style="font-size: 13px; font-weight: 700; color: #1e293b; margin-bottom: 12px; display: block;">3. Anti-Spam & Sending Compliance</label>
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px;">
            <div>
              <div style="font-size: 12px; font-weight: 600; color: #475569; margin-bottom: 4px;">Natural Send Delay (with +/- 35% Jitter)</div>
              <input type="range" min="8" max="45" value="15" style="width: 100%; accent-color: #3b82f6;">
              <div style="font-size: 11px; color: #64748b; margin-top: 2px;">15 seconds randomized (prevents spam heuristics)</div>
            </div>
            <div>
              <div style="font-size: 12px; font-weight: 600; color: #475569; margin-bottom: 4px;">Sender Account Rotation</div>
              <select style="width: 100%; height: 36px; border-radius: 6px; border: 1px solid #cbd5e1; font-size: 12px; padding: 0 8px;">
                <option selected>Rotate Across All 3 Connected Accounts (Round-Robin)</option>
                <option>sarah.outreach@enterprise.io (Single)</option>
                <option>campaign.alpha@enterprise.io (Single)</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      <!-- Dialog Footer -->
      <div style="padding: 16px 24px; background: white; border-top: 1px solid #e2e8f0; display: flex; align-items: center; justify-content: space-between;">
        <button style="background: #f1f5f9; color: #334155; border: 1px solid #cbd5e1; border-radius: 8px; padding: 10px 18px; font-size: 13px; font-weight: 600; cursor: pointer;">✉️ Send Test Email to Me</button>
        <div style="display: flex; gap: 10px; align-items: center;">
          <span style="font-size: 12px; color: #64748b; font-weight: 500;">Target Quota: <b>50 emails</b></span>
          <button style="background: linear-gradient(135deg, #2563eb, #1d4ed8); color: white; border: none; border-radius: 8px; padding: 10px 24px; font-size: 14px; font-weight: 700; cursor: pointer; box-shadow: 0 4px 12px rgba(37,99,235,0.3);">🚀 Send 50 Emails</button>
        </div>
      </div>
    </div>
  `;

  return getGoogleSheetsBase({
    activeTab: 'Lead Roster',
    modalHtml: dialogInnerHtml
  });
}

// 2. Build Screenshot 02: Sidebar UI (1920x1080)
function generateSidebarScreenshotHtml() {
  const sidebarInnerHtml = `
    <div style="display: flex; flex-direction: column; height: 100%; font-family: inherit;">
      <!-- Sidebar Header -->
      <div style="padding: 16px 20px; background: #0f172a; color: white; display: flex; align-items: center; justify-content: space-between;">
        <div style="display: flex; align-items: center; gap: 10px;">
          <span style="font-size: 20px;">⚡</span>
          <div>
            <div style="font-size: 15px; font-weight: 800;">SheetMerge Controller</div>
            <div style="font-size: 11px; color: #94a3b8;">Status: Active &bull; YAMM Synchronized</div>
          </div>
        </div>
        <span style="background: #22c55e; color: white; font-size: 10px; font-weight: 700; padding: 3px 8px; border-radius: 12px; animation: pulse 2s infinite;">RUNNING</span>
      </div>

      <!-- Sidebar Body -->
      <div style="padding: 18px; overflow-y: auto; display: flex; flex-direction: column; gap: 16px; flex: 1; background: #f8fafc;">
        
        <!-- Live Progress Card -->
        <div style="background: white; border: 1px solid #e2e8f0; border-radius: 12px; padding: 16px; box-shadow: 0 2px 6px rgba(0,0,0,0.03);">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
            <span style="font-size: 13px; font-weight: 700; color: #1e293b;">Daily Campaign Quota</span>
            <span style="font-size: 13px; font-weight: 800; color: #2563eb;">42 / 50 Sent</span>
          </div>
          <div style="height: 10px; background: #e2e8f0; border-radius: 5px; overflow: hidden; margin-bottom: 8px;">
            <div style="width: 84%; height: 100%; background: linear-gradient(90deg, #3b82f6, #10b981); border-radius: 5px;"></div>
          </div>
          <div style="font-size: 11px; color: #64748b; display: flex; justify-content: space-between;">
            <span>Current: Row 43 (Liam Thompson)</span>
            <span>Delay: 14s remaining</span>
          </div>
        </div>

        <!-- Stop Merge Button (High Prominence) -->
        <button style="background: linear-gradient(135deg, #ef4444, #dc2626); color: white; border: none; border-radius: 10px; padding: 14px; font-size: 14px; font-weight: 800; display: flex; align-items: center; justify-content: center; gap: 8px; box-shadow: 0 4px 12px rgba(239,68,68,0.3); cursor: pointer;">
          🛑 Stop Mail Merge Immediately
        </button>

        <!-- Live Scorecard -->
        <div style="background: white; border: 1px solid #e2e8f0; border-radius: 12px; padding: 16px; box-shadow: 0 2px 6px rgba(0,0,0,0.03);">
          <div style="font-size: 12px; font-weight: 700; color: #64748b; margin-bottom: 12px; text-transform: uppercase;">Live Campaign Engagement</div>
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px;">
            <div style="background: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 8px; padding: 10px; text-align: center;">
              <div style="font-size: 11px; color: #166534; font-weight: 600;">Opened</div>
              <div style="font-size: 20px; font-weight: 800; color: #15803d;">28 <span style="font-size: 11px; font-weight: normal;">(66.7%)</span></div>
            </div>
            <div style="background: #f5f3ff; border: 1px solid #ddd6fe; border-radius: 8px; padding: 10px; text-align: center;">
              <div style="font-size: 11px; color: #5b21b6; font-weight: 600;">Clicked</div>
              <div style="font-size: 20px; font-weight: 800; color: #6d28d9;">14 <span style="font-size: 11px; font-weight: normal;">(33.3%)</span></div>
            </div>
            <div style="background: #eff6ff; border: 1px solid #bfdbfe; border-radius: 8px; padding: 10px; text-align: center;">
              <div style="font-size: 11px; color: #1e40af; font-weight: 600;">Positive Reply</div>
              <div style="font-size: 20px; font-weight: 800; color: #1d4ed8;">4 <span style="font-size: 11px; font-weight: normal;">(9.5%)</span></div>
            </div>
            <div style="background: #fef2f2; border: 1px solid #fecaca; border-radius: 8px; padding: 10px; text-align: center;">
              <div style="font-size: 11px; color: #991b1b; font-weight: 600;">Bounced</div>
              <div style="font-size: 20px; font-weight: 800; color: #b91c1c;">1 <span style="font-size: 11px; font-weight: normal;">(0.4%)</span></div>
            </div>
          </div>
        </div>

        <!-- Quick List Management Tools -->
        <div style="background: white; border: 1px solid #e2e8f0; border-radius: 12px; padding: 16px; box-shadow: 0 2px 6px rgba(0,0,0,0.03);">
          <div style="font-size: 12px; font-weight: 700; color: #64748b; margin-bottom: 12px; text-transform: uppercase;">Lead Sanitation & Compliance</div>
          <div style="display: flex; flex-direction: column; gap: 8px;">
            <button style="background: #f8fafc; border: 1px solid #cbd5e1; border-radius: 6px; padding: 9px 12px; font-size: 12px; font-weight: 600; color: #334155; text-align: left; display: flex; align-items: center; justify-content: space-between; cursor: pointer;">
              <span>🔻 Move Bounced Leads to Bottom</span>
              <span style="font-size: 10px; background: #fee2e2; color: #991b1b; padding: 2px 6px; border-radius: 4px;">1 Lead Cleaned</span>
            </button>
            <button style="background: #f8fafc; border: 1px solid #cbd5e1; border-radius: 6px; padding: 9px 12px; font-size: 12px; font-weight: 600; color: #334155; text-align: left; display: flex; align-items: center; justify-content: space-between; cursor: pointer;">
              <span>✨ Build "Valid Contacts" List</span>
              <span style="font-size: 10px; background: #e0f2fe; color: #0369a1; padding: 2px 6px; border-radius: 4px;">Updated</span>
            </button>
            <button style="background: #f8fafc; border: 1px solid #cbd5e1; border-radius: 6px; padding: 9px 12px; font-size: 12px; font-weight: 600; color: #334155; text-align: left; display: flex; align-items: center; justify-content: space-between; cursor: pointer;">
              <span>🎯 Sync "Positive Responses" Sheet</span>
              <span style="font-size: 10px; background: #dcfce7; color: #166534; padding: 2px 6px; border-radius: 4px;">4 Synced</span>
            </button>
          </div>
        </div>

        <!-- Account Rotation Info -->
        <div style="background: white; border: 1px solid #e2e8f0; border-radius: 12px; padding: 14px; font-size: 11px; color: #64748b;">
          <div style="font-weight: 700; color: #334155; margin-bottom: 4px;">Multi-Account Round-Robin Active</div>
          Rotating across 3 sender addresses (sarah.outreach@, campaign.alpha@, team.outreach@) with RFC-compliant list-unsubscribe headers.
        </div>

      </div>

      <!-- Sidebar Footer -->
      <div style="padding: 12px 18px; background: #f1f5f9; border-top: 1px solid #e2e8f0; font-size: 11px; color: #64748b; display: flex; justify-content: space-between;">
        <span>YAMM Standard Mode</span>
        <span style="color: #2563eb; font-weight: 600; cursor: pointer;">⚙️ Open Settings</span>
      </div>
    </div>
  `;

  return getGoogleSheetsBase({
    activeTab: 'Lead Roster',
    sidebarHtml: sidebarInnerHtml
  });
}

// 3. Build Screenshot 03: Dashboard Sheet View (1920x1080)
function generateDashboardScreenshotHtml() {
  return getGoogleSheetsBase({
    activeTab: '📊 SheetMerge Dashboard',
    sheetType: 'dashboard'
  });
}

// 4. Build Screenshot 04: Settings & Automation Modal (1920x1080)
function generateSettingsScreenshotHtml() {
  const settingsModalHtml = `
    <div style="width: 760px; max-height: 840px; display: flex; flex-direction: column; font-family: inherit;">
      <!-- Header -->
      <div style="padding: 20px 24px; background: #0f172a; color: white; display: flex; align-items: center; justify-content: space-between;">
        <div>
          <div style="font-size: 17px; font-weight: 800;">⚙️ Automation & Multi-Account Settings</div>
          <div style="font-size: 12px; color: #94a3b8;">Configure daily scheduled triggers, sender aliases, and anti-spam heuristics</div>
        </div>
        <div style="font-size: 18px; color: #94a3b8; cursor: pointer;">✕</div>
      </div>

      <!-- Settings Content -->
      <div style="padding: 24px; overflow-y: auto; background: #f8fafc; display: flex; flex-direction: column; gap: 18px;">
        
        <!-- Multi-Account Rotation -->
        <div style="background: white; border: 1px solid #e2e8f0; border-radius: 12px; padding: 18px;">
          <div style="font-size: 14px; font-weight: 700; color: #0f172a; margin-bottom: 4px;">Multi-Account Sending & Rotation</div>
          <div style="font-size: 12px; color: #64748b; margin-bottom: 12px;">Distribute volume evenly across multiple authorized Gmail addresses to keep high domain reputation.</div>
          
          <div style="display: flex; flex-direction: column; gap: 8px;">
            <label style="display: flex; align-items: center; gap: 10px; font-size: 13px; font-weight: 500; color: #1e293b;">
              <input type="checkbox" checked style="accent-color: #2563eb; width: 16px; height: 16px;">
              Enable Round-Robin Account Rotation across registered senders
            </label>
            <div style="background: #f1f5f9; border-radius: 8px; padding: 10px 14px; font-size: 12px; color: #475569;">
              <b>Active Accounts:</b> sarah.outreach@enterprise.io, campaign.alpha@enterprise.io, team.outreach@enterprise.io
            </div>
          </div>
        </div>

        <!-- Daily Automated Trigger -->
        <div style="background: white; border: 1px solid #e2e8f0; border-radius: 12px; padding: 18px;">
          <div style="font-size: 14px; font-weight: 700; color: #0f172a; margin-bottom: 4px;">Automated Daily Traversal Schedule</div>
          <div style="font-size: 12px; color: #64748b; margin-bottom: 12px;">Automatically resumes merge each morning from the next uncontacted row, sending up to 50 emails.</div>
          
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px;">
            <div>
              <label style="font-size: 12px; font-weight: 600; color: #475569; display: block; margin-bottom: 4px;">Trigger Hour</label>
              <select style="width: 100%; height: 38px; border-radius: 6px; border: 1px solid #cbd5e1; font-size: 13px; padding: 0 10px;">
                <option selected>9:00 AM Daily</option>
                <option>10:00 AM Daily</option>
                <option>11:00 AM Daily</option>
              </select>
            </div>
            <div>
              <label style="font-size: 12px; font-weight: 600; color: #475569; display: block; margin-bottom: 4px;">Daily Successful Quota</label>
              <input type="number" value="50" style="width: 100%; height: 38px; border-radius: 6px; border: 1px solid #cbd5e1; font-size: 13px; padding: 0 10px; font-weight: bold;">
            </div>
          </div>
        </div>

        <!-- Tracking & Unsubscribe Options -->
        <div style="background: white; border: 1px solid #e2e8f0; border-radius: 12px; padding: 18px;">
          <div style="font-size: 14px; font-weight: 700; color: #0f172a; margin-bottom: 12px;">Engagement Tracking & Compliance</div>
          <div style="display: flex; flex-direction: column; gap: 10px;">
            <label style="display: flex; align-items: center; gap: 10px; font-size: 13px; color: #1e293b;">
              <input type="checkbox" checked style="accent-color: #2563eb; width: 16px; height: 16px;">
              Enable Transparent 1x1 Pixel Open Tracking
            </label>
            <label style="display: flex; align-items: center; gap: 10px; font-size: 13px; color: #1e293b;">
              <input type="checkbox" checked style="accent-color: #2563eb; width: 16px; height: 16px;">
              Enable Click Tracking with Web App Redirector
            </label>
            <label style="display: flex; align-items: center; gap: 10px; font-size: 13px; color: #1e293b;">
              <input type="checkbox" checked style="accent-color: #2563eb; width: 16px; height: 16px;">
              Inject 1-Click RFC-Compliant Unsubscribe Footer in every email
            </label>
          </div>
        </div>

      </div>

      <!-- Footer -->
      <div style="padding: 16px 24px; background: white; border-top: 1px solid #e2e8f0; display: flex; justify-content: space-between; align-items: center;">
        <button style="background: #f1f5f9; border: 1px solid #cbd5e1; border-radius: 6px; padding: 8px 16px; font-size: 12px; font-weight: 600; color: #64748b;">Export Config (JSON)</button>
        <button style="background: #2563eb; color: white; border: none; border-radius: 8px; padding: 10px 22px; font-size: 13px; font-weight: 700;">Save Configuration</button>
      </div>
    </div>
  `;

  return getGoogleSheetsBase({
    activeTab: 'Lead Roster',
    modalHtml: settingsModalHtml
  });
}

// 5. Build Screenshot 05: YAMM Coexistence Focus & Menu Bar (1920x1080)
function generateYammCoexistenceScreenshotHtml() {
  return getGoogleSheetsBase({
    activeTab: 'Lead Roster',
    showMenuDropdown: true,
    highlightCellNote: true
  });
}

// Main execution routine: generates the 5 standalone HTML showcase views
function run() {
  console.log('Generating 1920x1080 HTML views in screenshots directory...');

  const views = [
    { htmlFile: '01_sheetmerge_launch_dialog.html', pngFile: '01_sheetmerge_launch_dialog_1080p.png', content: generateDialogScreenshotHtml(), title: 'Main Launch Dialog' },
    { htmlFile: '02_sheetmerge_sidebar.html', pngFile: '02_sheetmerge_sidebar_1080p.png', content: generateSidebarScreenshotHtml(), title: 'Live Controller Sidebar' },
    { htmlFile: '03_sheetmerge_dashboard.html', pngFile: '03_sheetmerge_dashboard_1080p.png', content: generateDashboardScreenshotHtml(), title: 'Analytics Dashboard Tab' },
    { htmlFile: '04_sheetmerge_settings.html', pngFile: '04_sheetmerge_settings_1080p.png', content: generateSettingsScreenshotHtml(), title: 'Automation & Accounts Settings' },
    { htmlFile: '05_yamm_coexistence_sheet.html', pngFile: '05_yamm_coexistence_sheet_1080p.png', content: generateYammCoexistenceScreenshotHtml(), title: 'YAMM Coexistence & Menu Bar' }
  ];

  views.forEach(v => {
    const filePath = path.join(SCREENSHOTS_DIR, v.htmlFile);
    fs.writeFileSync(filePath, v.content, 'utf-8');
    console.log(`✓ Generated HTML: ${v.htmlFile} (${v.title})`);
  });

  console.log('All 5 HTML views generated.');
}

run();
