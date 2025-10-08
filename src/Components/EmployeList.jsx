import { useRef, useState, useMemo } from 'react';
import * as XLSX from 'xlsx';

function EmployeList() {
  const [formData, setFormData] = useState({
    name: '',
    date: '',
    shift: '',
    site: 'OnShore',
  });

  const [roasterList, setRoasterList] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [siteFilter, setSiteFilter] = useState('all');
  const fileInputRef = useRef(null);

  const SHIFTS = ['Morning', 'Evening', 'Night'];

  // --- Normalizers ---
  const normalizeShift = (val) => {
    if (!val) return '';
    const s = String(val).trim().toUpperCase();
    if (s === 'M' || s === 'MORNING') return 'Morning';
    if (s === 'E' || s === 'EVENING') return 'Evening';
    if (s === 'N' || s === 'NIGHT') return 'Night';
    return '';
  };

  const excelDateToISO = (d) => {
    try {
      const excelEpoch = new Date(Date.UTC(1899, 11, 30));
      const ms = Number(d) * 24 * 60 * 60 * 1000;
      const date = new Date(excelEpoch.getTime() + ms);
      return date.toISOString().split('T')[0];
    } catch {
      return '';
    }
  };

  const normalizeDate = (val) => {
    if (!val) return '';
    if (typeof val === 'number') return excelDateToISO(val);
    const s = String(val).trim();
    const d = new Date(s);
    if (!isNaN(d.getTime())) return d.toISOString().split('T')[0];
    if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
    return '';
  };

  const normalizeSite = (val) => {
    const s = String(val || '').trim().toLowerCase();
    if (s === 'onshore') return 'OnShore';
    if (s === 'offshore') return 'OffShore';
    return 'OnShore';
  };

  const getFirst = (obj, keys) => {
    for (const k of keys) {
      if (obj[k] !== undefined && obj[k] !== null && String(obj[k]).trim() !== '') {
        return obj[k];
      }
    }
    return '';
  };

  const dedupeBy = (list, getKey) => {
    const seen = new Set();
    const out = [];
    for (const item of list) {
      const key = getKey(item);
      if (!seen.has(key)) {
        seen.add(key);
        out.push(item);
      }
    }
    return out;
  };

  // --- Handlers ---
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const clean = {
      name: formData.name.trim(),
      date: formData.date || new Date().toISOString().split('T')[0],
      shift: normalizeShift(formData.shift),
      site: normalizeSite(formData.site),
    };
    setRoasterList((prev) =>
      dedupeBy([...prev, clean], (x) => `${x.name}|${x.date}|${x.site}`)
    );
    setFormData({ name: '', date: '', shift: '', site: 'OnShore' });
    setShowForm(false);
  };

  const handleUploadClick = () => fileInputRef.current?.click();

  const handleFileSelected = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const data = await file.arrayBuffer();
      const workbook = XLSX.read(data, { type: 'array' });
      const sheetName = workbook.SheetNames[0];
      const sheet = workbook.Sheets[sheetName];

      // Read as arrays first to normalize headers
      const rows = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: '' });
      if (rows.length < 2) {
        alert('No data found in Excel.');
        return;
      }

      // Normalize headers
      const headers = rows[0].map((h) => String(h).trim());
      const dataRows = rows.slice(1);

      // Convert to objects
      const parsedRows = dataRows.map((row) => {
        const obj = {};
        headers.forEach((h, i) => {
          obj[h] = row[i];
        });
        return obj;
      });

      const parsed = parsedRows
        .map((r) => {
          const name = String(getFirst(r, ['Name', 'Employee Name', 'name'])).trim();
          const date = normalizeDate(getFirst(r, ['Date', 'date']));
          const shift = normalizeShift(getFirst(r, ['Shift', 'shift']));
          const site = normalizeSite(getFirst(r, ['Site', 'Location', 'Type', 'site', 'location', 'type']));
          if (!name) return null;
          return { name, date, shift, site };
        })
        .filter(Boolean);

      if (parsed.length === 0) {
        alert('No valid rows found. Please check your column headers: Name, Date, Shift, Site.');
        e.target.value = '';
        return;
      }

      setRoasterList((prev) => {
        const combined = [...prev, ...parsed];
        return dedupeBy(combined, (x) => `${x.name}|${x.date}|${x.site}`);
      });

      e.target.value = '';
    } catch (err) {
      console.error(err);
      alert('Failed to read the Excel file. Please ensure it is a valid .xlsx/.xls file.');
      e.target.value = '';
    }
  };

  const filteredList = useMemo(() => {
    if (siteFilter === 'all') return roasterList;
    const want = siteFilter === 'onshore' ? 'OnShore' : 'OffShore';
    return roasterList.filter((r) => r.site === want);
  }, [roasterList, siteFilter]);

  return (
    <div className="roaster-container">
      <div className="toolbar">
        <div className="left-actions">
          <button className="add-button" onClick={() => setShowForm((s) => !s)}>
            {showForm ? 'Cancel' : 'Add Employee'}
          </button>
        </div>
        <div className="right-actions">
          <button className="upload-button" onClick={handleUploadClick}>
            Upload from Excel
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".xlsx,.xls"
            style={{ display: 'none' }}
            onChange={handleFileSelected}
          />
        </div>
      </div>

      <div className="filter-bar">
        <span>View:</span>
        <button className={`filter-chip ${siteFilter === 'all' ? 'active' : ''}`} onClick={() => setSiteFilter('all')}>All</button>
        <button className={`filter-chip ${siteFilter === 'onshore' ? 'active' : ''}`} onClick={() => setSiteFilter('onshore')}>OnShore</button>
        <button className={`filter-chip ${siteFilter === 'offshore' ? 'active' : ''}`} onClick={() => setSiteFilter('offshore')}>OffShore</button>
      </div>

      <table className="roaster-table">
        <thead>
          <tr>
            <th>Name</th>
            <th>Date</th>
            <th>Shift</th>
            <th>Site</th>
          </tr>
        </thead>
        <tbody>
          {filteredList.length === 0 ? (
            <tr>
              <td colSpan="4" style={{ textAlign: 'center' }}>No employees to show.</td>
            </tr>
          ) : (
            filteredList.map((entry, index) => (
              <tr key={`${entry.name}-${entry.date}-${entry.site}-${index}`}>
                <td>{entry.name}</td>
                <td>{entry.date}</td>
                <td>{entry.shift}</td>
                <td>{entry.site}</td>
              </tr>
            ))
          )}
        </tbody>
      </table>

      {showForm && (
        <form onSubmit={handleSubmit} className="roaster-form">
          <input type="text" name="name" placeholder="Employee Name" value={formData.name} onChange={handleChange} required />
          <input type="date" name="date" value={formData.date} onChange={handleChange} />
          <select name="shift" value={formData.shift} onChange={handleChange}>
            <option value="">Select Shift</option>
            <option value="Morning">Morning</option>
            <option value="Evening">Evening</option>
            <option value="Night">Night</option>
          </select>
          <select name="site" value={formData.site} onChange={handleChange}>
            <option value="OnShore">OnShore</option>
            <option value="OffShore">OffShore</option>
          </select>
          <button type="submit">Submit</button>
        </form>
      )}
    </div>
  );
}

export default EmployeList;