// CITIZEN DIRECTORY API

var mockCitizens = [];
window.pendingCitizenId = null;

async function fetchCitizens() {
  try {
    const endpoints = [
      '/api/citizen/directory',
      '/civentral/api/citizen/directory',
      '/api/citizen/get-directory.php',
      '/civentral/api/citizen/get-directory.php'
    ];
    let response = null;
    for (const ep of endpoints) {
      try {
        const res = await fetch(ep);
        if (res.ok) {
          response = res;
          break;
        }
      } catch (e) {}
    }

    if (!response) {
      throw new Error('Failed to reach citizen directory endpoint');
    }

    const result = await response.json();
    if (result.status === 'success') {
      const raw = result.data || [];
      mockCitizens = typeof window.sortCitizensNewestFirst === 'function'
        ? window.sortCitizensNewestFirst(raw)
        : raw;

      if (typeof filterCitizenTable === 'function') {
        filterCitizenTable(false);
      } else if (typeof renderCitizens === 'function') {
        renderCitizens(mockCitizens);
      }
    } else {
      if (typeof filterCitizenTable === 'function') filterCitizenTable(false);
      if (typeof showToast === 'function') showToast(result.message || 'Failed to fetch citizens.', true);
    }
  } catch (error) {
    console.error('Error fetching citizens:', error);
    if (typeof filterCitizenTable === 'function') filterCitizenTable(false);
    if (typeof showToast === 'function') showToast('An error occurred while fetching citizens.', true);
  }
}

function exportCitizensCsv() {
  if (typeof window.hideCitizenPopovers === 'function') window.hideCitizenPopovers();

  const filtered = typeof window.getFilteredCitizens === 'function'
    ? window.getFilteredCitizens()
    : (Array.isArray(mockCitizens) ? mockCitizens : []);

  let csvContent = 'data:text/csv;charset=utf-8,';
  csvContent += 'Citizen ID,Full Name,Email Address,Barangay,Account Status,Reg Date,Last Login\r\n';

  filtered.forEach((cit) => {
    const norm = typeof window.normalizeCitizenLabel === 'function' ? window.normalizeCitizenLabel : (s) => s;
    const row = [
      cit.id || '',
      norm(cit.name || ''),
      cit.email || '',
      norm(cit.barangay || ''),
      cit.status || '',
      cit.regDate || '',
      cit.lastLogin || ''
    ].map((v) => `"${String(v).replace(/"/g, '""')}"`).join(',');
    csvContent += row + '\r\n';
  });

  const encodedUri = encodeURI(csvContent);
  const link = document.createElement('a');
  link.setAttribute('href', encodedUri);
  link.setAttribute('download', `CIVENTRAL_Citizen_Directory_Export_${new Date().toISOString().split('T')[0]}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  try {
    fetch('../../api/employee/audit-logs.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      keepalive: true,
      body: JSON.stringify({
        action: 'CSV Report Exported',
        target_table: 'citizens',
        description: `Exported ${filtered.length} citizen directory record(s) to CSV.`,
        status: 'Success',
        context_json: { event_type: 'activity', no_change: true, format: 'CSV', record_count: filtered.length }
      })
    }).catch(() => {});
  } catch (_) {}

  if (typeof showToast === 'function') showToast(`Successfully compiled and exported ${filtered.length} citizen profiles.`);
}
window.exportCitizensCsv = exportCitizensCsv;
