// --- 1. COMPREHENSIVE LOCATION DATA (Districts + Mandals/Cities) ---
const apLocations = {
    "Anantapur": ["Anantapur City", "Dharmavaram", "Guntakal", "Hindupur", "Tadipatri", "Kadiri", "Rayadurg", "Kalyandurg"],
    "Chittoor": ["Chittoor City", "Tirupati", "Madanapalle", "Srikalahasti", "Palamaner", "Kuppam", "Punganur", "Nagari"],
    "East Godavari": ["Kakinada", "Rajahmundry", "Amalapuram", "Mandapeta", "Samalkot", "Pithapuram", "Tuni", "Ramachandrapuram"],
    "Guntur": ["Guntur City", "Tenali", "Mangalagiri", "Bapatla", "Narasaraopet", "Chilakaluripet", "Repalle", "Ponnur", "Sattenapalle"],
    "Krishna": ["Vijayawada", "Machilipatnam", "Gudivada", "Nuzvid", "Jaggayyapeta", "Pedana", "Tiruvuru", "Gannavaram"],
    "Kurnool": ["Kurnool City", "Nandyal", "Adoni", "Yemmiganur", "Dhone", "Allagadda", "Nandikotkur", "Atmakur"],
    "Nellore": ["Nellore City", "Kavali", "Gudur", "Venkatagiri", "Atmakur", "Sullurpeta", "Naidupet"],
    "Prakasam": ["Ongole", "Chirala", "Kandukur", "Markapur", "Giddalur", "Podili", "Addanki"],
    "Srikakulam": ["Srikakulam City", "Amadalavalasa", "Palasa", "Tekkali", "Narasannapeta", "Ichchapuram", "Rajam"],
    "Visakhapatnam": ["Visakhapatnam City", "Gajuwaka", "Anakapalle", "Bheemunipatnam", "Pendurthi", "Yelamanchili", "Narsipatnam"],
    "Vizianagaram": ["Vizianagaram City", "Bobbili", "Parvathipuram", "Salur", "Cheepurupalli", "Gajapathinagaram"],
    "West Godavari": ["Eluru", "Bhimavaram", "Tadepalligudem", "Tanuku", "Palakollu", "Narsapuram", "Jangareddygudem"],
    "YSR Kadapa": ["Kadapa City", "Proddatur", "Pulivendula", "Rayachoti", "Jammalamadugu", "Mydukur", "Badvel"]
};

const apDistricts = Object.keys(apLocations);

// --- State Management ---
function getReports() { return JSON.parse(localStorage.getItem("reports") || "[]"); }
function saveReport(r) { 
    const list = getReports(); 
    list.push(r); 
    localStorage.setItem("reports", JSON.stringify(list)); 
}
function getTurnoutStats() { return JSON.parse(localStorage.getItem("turnoutStats") || "[]"); }

// --- Seeding Data (Using Real Locations) ---
function seedData() {
    if(getReports().length > 0) return;
    
    const issues = ["Vote Rigging", "Violence", "EVM Malfunction", "Logistics", "Bribery", "Voter Suppression"];
    const reports = [];

    for(let i=0; i<60; i++) {
        const dist = apDistricts[Math.floor(Math.random() * apDistricts.length)];
        const subs = apLocations[dist];
        const sub = subs[Math.floor(Math.random() * subs.length)];
        
        reports.push({
            role: Math.random() > 0.3 ? "citizen" : "observer",
            district: dist,
            subLocation: sub,
            issue: issues[Math.floor(Math.random() * issues.length)],
            description: "Automated test report description.",
            timestamp: new Date(Date.now() - Math.floor(Math.random() * 86400000)).toISOString()
        });
    }
    localStorage.setItem("reports", JSON.stringify(reports));

    if(getTurnoutStats().length === 0) {
        const stats = apDistricts.map(d => ({
            district: d,
            total: 200000 + Math.floor(Math.random() * 100000),
            polled: 0
        }));
        stats.forEach(s => s.polled = Math.floor(s.total * (0.60 + Math.random() * 0.30)));
        localStorage.setItem("turnoutStats", JSON.stringify(stats));
    }
}
seedData();

// --- Routing ---
const dashboard = document.getElementById("dashboard");
document.getElementById("roleSelector").addEventListener("change", (e) => loadDashboard(e.target.value));

function loadDashboard(role) {
    dashboard.innerHTML = "";
    if(role === 'analyst') renderAnalystDashboard();
    else if(role === 'admin') renderAdminDashboard();
    else if(role === 'citizen') renderReportForm('citizen');
    else if(role === 'observer') renderReportForm('observer');
}

// --- 1. ANALYST DASHBOARD ---
function renderAnalystDashboard() {
    dashboard.innerHTML = `
        <div class="filter-bar">
            <div class="filter-group">
                <label>State</label>
                <input type="text" value="Andhra Pradesh" disabled class="filter-input" style="background: #eee;">
            </div>
            <div class="filter-group">
                <label>District</label>
                <select id="districtFilter" class="filter-input">
                    <option value="ALL">All Districts</option>
                    ${apDistricts.map(d => `<option value="${d}">${d}</option>`).join("")}
                </select>
            </div>
            <div class="filter-group">
                <label>Mandal / City</label>
                <select id="subFilter" class="filter-input" disabled>
                    <option value="ALL">All Mandals/Cities</option>
                </select>
            </div>
            <div class="filter-group" style="flex:0; min-width:auto;">
                <label>&nbsp;</label>
                <button class="btn-primary" onclick="refreshAnalystData()" style="padding:0.5rem 1rem;"><i class="fa-solid fa-rotate-right"></i></button>
            </div>
        </div>

        <div class="kpi-grid">
            <div class="kpi-card" style="border-left-color: #3b82f6;">
                <span style="font-size:0.875rem; color:#6b7280;">TOTAL REPORTS</span>
                <span class="kpi-value" id="kpiTotal">0</span>
            </div>
            <div class="kpi-card" style="border-left-color: #ef4444;">
                <span style="font-size:0.875rem; color:#6b7280;">CRITICAL ALERTS</span>
                <span class="kpi-value" id="kpiCritical">0</span>
            </div>
            <div class="kpi-card" style="border-left-color: #10b981;">
                <span style="font-size:0.875rem; color:#6b7280;">VOTER TURNOUT</span>
                <span class="kpi-value" id="kpiTurnout">0%</span>
            </div>
        </div>

        <div class="charts-grid">
            <div class="card">
                <div class="card-header"><h3 class="card-title">Issues by Mandal/Location</h3></div>
                <div class="chart-container"><canvas id="stackedBarChart"></canvas></div>
            </div>
            <div class="card">
                <div class="card-header"><h3 class="card-title">Issue Types</h3></div>
                <div class="chart-container"><canvas id="doughnutChart"></canvas></div>
            </div>
        </div>
        
            <div class="card">
            <div class="card-header"><h3 class="card-title">Voter Turnout Trends</h3></div>
            <div class="chart-container" style="height:300px;"><canvas id="turnoutChart"></canvas></div>
        </div>
    `;

    const distSelect = document.getElementById("districtFilter");
    const subSelect = document.getElementById("subFilter");

    // Logic to populate Mandals based on District
    distSelect.addEventListener("change", () => {
        const dist = distSelect.value;
        subSelect.innerHTML = '<option value="ALL">All Mandals/Cities</option>';
        
        if(dist !== 'ALL' && apLocations[dist]) {
            apLocations[dist].forEach(m => {
                subSelect.innerHTML += `<option value="${m}">${m}</option>`;
            });
            subSelect.disabled = false;
        } else {
            subSelect.disabled = true;
        }
        refreshAnalystData();
    });

    subSelect.addEventListener("change", refreshAnalystData);
    setTimeout(refreshAnalystData, 100);
}

function refreshAnalystData() {
    const reports = getReports();
    const distFilter = document.getElementById("districtFilter").value;
    const subFilter = document.getElementById("subFilter").value;

    let filtered = reports;
    if(distFilter !== 'ALL') filtered = filtered.filter(r => r.district === distFilter);
    if(subFilter !== 'ALL') filtered = filtered.filter(r => r.subLocation === subFilter);

    // Update KPIs
    document.getElementById("kpiTotal").innerText = filtered.length;
    document.getElementById("kpiCritical").innerText = filtered.filter(r => ['Violence', 'Vote Rigging'].includes(r.issue)).length;
    
    const turnoutStats = getTurnoutStats();
    let tData = turnoutStats;
    if(distFilter !== 'ALL') tData = tData.filter(d => d.district === distFilter);
    
    let totalV = 0, polledV = 0;
    tData.forEach(d => { totalV += d.total; polledV += d.polled; });
    document.getElementById("kpiTurnout").innerText = totalV ? ((polledV/totalV)*100).toFixed(1) + "%" : "0%";

    renderStackedChart(filtered, distFilter);
    renderDoughnutChart(filtered);
    renderTurnoutChart(tData);
}

function renderStackedChart(data, distFilter) {
    const ctx = document.getElementById("stackedBarChart").getContext("2d");
    if(window.chartStacked) window.chartStacked.destroy();

    // If All districts selected -> Group by District
    // If District selected -> Group by Mandal/City
    const groupKey = (distFilter === 'ALL') ? 'district' : 'subLocation';
    
    const grouped = {};
    const labels = [];
    const issues = ["Vote Rigging", "Violence", "EVM Malfunction", "Logistics", "Bribery", "Voter Suppression"];

    data.forEach(r => {
        const k = r[groupKey];
        if(!labels.includes(k)) labels.push(k);
        if(!grouped[k]) grouped[k] = {};
        grouped[k][r.issue] = (grouped[k][r.issue] || 0) + 1;
    });

    const datasets = issues.map((issue, i) => ({
        label: issue,
        data: labels.map(l => grouped[l]?.[issue] || 0),
        backgroundColor: ['#ef4444', '#f97316', '#eab308', '#3b82f6', '#8b5cf6', '#10b981'][i]
    }));

    window.chartStacked = new Chart(ctx, {
        type: 'bar',
        data: { labels, datasets },
        options: { responsive: true, maintainAspectRatio: false, scales: { x: { stacked: true }, y: { stacked: true } } }
    });
}

function renderDoughnutChart(data) {
    const ctx = document.getElementById("doughnutChart").getContext("2d");
    if(window.chartDoughnut) window.chartDoughnut.destroy();
    
    const counts = {};
    data.forEach(r => counts[r.issue] = (counts[r.issue] || 0) + 1);

    window.chartDoughnut = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: Object.keys(counts),
            datasets: [{ data: Object.values(counts), backgroundColor: ['#ef4444', '#f97316', '#eab308', '#3b82f6', '#8b5cf6', '#10b981'] }]
        },
        options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'right' } } }
    });
}

function renderTurnoutChart(data) {
    const ctx = document.getElementById("turnoutChart").getContext("2d");
    if(window.chartTurnout) window.chartTurnout.destroy();

    window.chartTurnout = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: data.map(d => d.district),
            datasets: [{
                label: 'Turnout %',
                data: data.map(d => ((d.polled/d.total)*100).toFixed(1)),
                backgroundColor: '#3b82f6', borderRadius: 4
            }]
        },
        options: { responsive: true, maintainAspectRatio: false, scales: { y: { min: 50, max: 100 } } }
    });
}

// --- 2. REPORT FORMS (Citizen/Observer) with Dynamic Dropdown ---
function renderReportForm(role) {
    const title = role === 'citizen' ? 'Citizen Incident Report' : 'Observer Official Log';
    const color = role === 'citizen' ? 'var(--success)' : 'var(--secondary)';
    
    dashboard.innerHTML = `
        <div class="card" style="max-width: 800px; margin: 0 auto; border-top: 5px solid ${color};">
            <div class="card-header"><h3 class="card-title">${title}</h3></div>
            <form id="submissionForm" class="form-grid">
                <div>
                    <label style="display:block; margin-bottom:5px; font-weight:600;">District</label>
                    <select id="frmDistrict" class="filter-input" style="width:100%" required>
                        <option value="">Select District...</option>
                        ${apDistricts.map(d => `<option value="${d}">${d}</option>`).join("")}
                    </select>
                </div>
                <div>
                    <label style="display:block; margin-bottom:5px; font-weight:600;">Mandal / City / Ward</label>
                    <select id="frmMandal" class="filter-input" style="width:100%" disabled required>
                        <option value="">Select District First</option>
                    </select>
                </div>
                <div class="full-width">
                    <label style="display:block; margin-bottom:5px; font-weight:600;">Issue Type</label>
                    <select id="frmIssue" class="filter-input" style="width:100%" required>
                        <option value="Logistics">Logistics / Delay</option>
                        <option value="EVM Malfunction">EVM Malfunction</option>
                        <option value="Violence">Violence / Intimidation</option>
                        <option value="Vote Rigging">Rigging</option>
                        <option value="Bribery">Bribery</option>
                            <option value="Voter Suppression">Voter Suppression</option>
                    </select>
                </div>
                <div class="full-width">
                    <label style="display:block; margin-bottom:5px; font-weight:600;">Description</label>
                    <textarea id="frmDesc" class="filter-input" style="width:100%" rows="4" placeholder="Describe details..." required></textarea>
                </div>
                <div class="full-width">
                    <button type="submit" class="btn-primary" style="width:100%">Submit Report</button>
                </div>
            </form>
        </div>
    `;

    // Dynamic Dropdown Logic for Form
    const distInput = document.getElementById("frmDistrict");
    const mandalInput = document.getElementById("frmMandal");

    distInput.addEventListener("change", () => {
        const dist = distInput.value;
        mandalInput.innerHTML = '<option value="">Select Mandal/City...</option>';
        
        if(dist && apLocations[dist]) {
            apLocations[dist].forEach(m => {
                mandalInput.innerHTML += `<option value="${m}">${m}</option>`;
            });
            mandalInput.disabled = false;
        } else {
            mandalInput.innerHTML = '<option value="">Select District First</option>';
            mandalInput.disabled = true;
        }
    });

    document.getElementById("submissionForm").addEventListener("submit", (e) => {
        e.preventDefault();
        const report = {
            role: role,
            district: distInput.value,
            subLocation: mandalInput.value,
            issue: document.getElementById("frmIssue").value,
            description: document.getElementById("frmDesc").value,
            timestamp: new Date().toISOString()
        };
        saveReport(report);
        alert("Report Submitted Successfully!");
        document.getElementById("submissionForm").reset();
    });
}

// --- 3. ADMIN DASHBOARD ---
function renderAdminDashboard() {
    dashboard.innerHTML = `
        <div class="card">
            <div class="card-header">
                <h3 class="card-title">Live Report Feed</h3>
                <div style="display:flex; gap:10px;">
                    <input type="text" id="adminSearch" placeholder="Search District/Mandal..." class="filter-input">
                    <select id="adminIssueFilter" class="filter-input">
                        <option value="ALL">All Issues</option>
                        <option value="Violence">Violence</option>
                        <option value="Vote Rigging">Rigging</option>
                    </select>
                </div>
            </div>
            <ul id="adminFeed" class="report-list"></ul>
        </div>
    `;
    
    const renderFeed = () => {
        const search = document.getElementById("adminSearch").value.toLowerCase();
        const issueFilter = document.getElementById("adminIssueFilter").value;
        let reports = getReports().reverse();
        
        const filtered = reports.filter(r => {
            const matchText = r.description.toLowerCase().includes(search) || r.district.toLowerCase().includes(search) || r.subLocation.toLowerCase().includes(search);
            const matchIssue = issueFilter === 'ALL' || r.issue === issueFilter;
            return matchText && matchIssue;
        });

        document.getElementById("adminFeed").innerHTML = filtered.map(r => `
            <li class="report-item">
                    <div style="display:flex; align-items:center; justify-content:center; width:40px; height:40px; border-radius:50%; background:${['Violence','Vote Rigging'].includes(r.issue)?'#fee2e2':'#f0f9ff'}">
                    <i class="fa-solid ${r.role==='observer'?'fa-user-shield':'fa-user'}" style="color:${['Violence','Vote Rigging'].includes(r.issue)?'#ef4444':'#3b82f6'}"></i>
                </div>
                <div>
                    <h4 style="margin:0;">${r.district} <span style="color:#9ca3af">/</span> ${r.subLocation} <span class="badge ${['Violence','Vote Rigging'].includes(r.issue)?'badge-critical':''}">${r.issue}</span></h4>
                    <p style="margin:0; color:#6b7280; font-size:0.9rem;">${r.description}</p>
                </div>
                <div style="text-align:right; font-size:0.8rem; color:#9ca3af;">${new Date(r.timestamp).toLocaleTimeString()}</div>
            </li>
        `).join("") || '<div style="padding:20px; text-align:center;">No reports.</div>';
    };

    document.getElementById("adminSearch").addEventListener("input", renderFeed);
    document.getElementById("adminIssueFilter").addEventListener("change", renderFeed);
    renderFeed();
}
