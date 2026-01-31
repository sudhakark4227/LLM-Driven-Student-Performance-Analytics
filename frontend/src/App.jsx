import React, { useState, useEffect, useRef } from 'react';

// Icons using Lucide-style SVG paths
const Icons = {
  Brain: () => <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 5a3 3 0 1 0-5.997.125 4 4 0 0 0-2.526 5.77 4 4 0 0 0 .556 6.588A4 4 0 1 0 12 18Z" /><path d="M12 5a3 3 0 1 1 5.997.125 4 4 0 0 1 2.526 5.77 4 4 0 0 1-.556 6.588A4 4 0 1 1 12 18Z" /><path d="M15 13a4.5 4.5 0 0 1-3-4 4.5 4.5 0 0 1-3 4" /><path d="M17.599 6.5a3 3 0 0 0 .399-1.375" /><path d="M6.003 5.125A3 3 0 0 0 6.401 6.5" /><path d="M3.477 10.896a4 4 0 0 1 .585-.396" /><path d="M19.938 10.5a4 4 0 0 1 .585.396" /><path d="M6 18a4 4 0 0 1-1.97-3.484" /><path d="M20 14.516A4 4 0 0 1 18 18" /></svg>,
  Dashboard: () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="7" height="9" x="3" y="3" rx="1" /><rect width="7" height="5" x="14" y="3" rx="1" /><rect width="7" height="9" x="14" y="12" rx="1" /><rect width="7" height="5" x="3" y="16" rx="1" /></svg>,
  Users: () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M22 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" /></svg>,
  Chart: () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 3v18h18" /><path d="m19 9-5 5-4-4-3 3" /></svg>,
  Upload: () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="17 8 12 3 7 8" /><line x1="12" x2="12" y1="3" y2="15" /></svg>,
  Bell: () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" /><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" /></svg>,
  Search: () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8" /><path d="m21 21-4.3-4.3" /></svg>,
  Check: () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12" /></svg>
};

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [adminProfile, setAdminProfile] = useState({ name: 'Alex Chen', role: 'Principal Head' });
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [tempProfile, setTempProfile] = useState({ ...adminProfile });

  useEffect(() => {
    fetchStudents();
  }, []);

  const fetchStudents = async () => {
    setLoading(true);
    try {
      const res = await fetch('http://localhost:8000/students');
      if (res.ok) {
        const data = await res.json();
        setStudents(data);
      }
    } catch (e) {
      console.error("Connection Error", e);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = async (id, data) => {
    try {
      const res = await fetch(`http://localhost:8000/students/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      const updated = await res.json();
      setStudents(prev => prev.map(s => s.id === id ? updated : s));
    } catch (e) { console.error("Update failed", e); }
  };

  const handleUpload = async (file) => {
    const fd = new FormData();
    fd.append('file', file);
    try {
      setLoading(true);
      const res = await fetch('http://localhost:8000/upload/csv', { method: 'POST', body: fd });
      const newStudents = await res.json();
      setStudents(prev => [...prev, ...newStudents]);
      alert(`Imported ${newStudents.length} records.`);
    } catch (e) { console.error(e); alert("Failed to upload"); }
    finally { setLoading(false); }
  };

  const handleRecalculate = async () => {
    try {
      setLoading(true);
      const res = await fetch('http://localhost:8000/admin/recalculate', { method: 'POST' });
      if (res.ok) {
        await fetchStudents(); // Refresh data
        alert("AI Insights recalculated for all students.");
      }
    } catch (e) {
      console.error("Recalculate failed", e);
      alert("Failed to recalculate.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="dashboard-layout">
      {/* Sidebar */}
      <aside className="sidebar">
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '2.5rem' }}>
          <div style={{ background: 'var(--accent-primary)', width: '36px', height: '36px', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white' }}>
            <Icons.Brain />
          </div>
          <div>
            <h2 style={{ fontSize: '1.1rem', margin: 0, fontWeight: 700 }}>EduMind AI</h2>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Analytics Platform</span>
          </div>
        </div>

        <nav style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          <SidebarItem icon={<Icons.Dashboard />} label="Overview" active={activeTab === 'dashboard'} onClick={() => setActiveTab('dashboard')} />
          <SidebarItem icon={<Icons.Users />} label="Student Admin" active={activeTab === 'students'} onClick={() => setActiveTab('students')} />
          <SidebarItem icon={<Icons.Chart />} label="AI Recommendations" active={activeTab === 'predictions'} onClick={() => setActiveTab('predictions')} />
        </nav>

        <div style={{ marginTop: 'auto' }}>
          <div className="card" style={{ padding: '1rem', background: '#1e293b', border: 'none' }}>
            <p className="text-sm font-bold" style={{ margin: '0 0 0.25rem 0' }}>System Status</p>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.8rem', color: 'var(--success)' }}>
              <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--success)', boxShadow: '0 0 8px var(--success)' }}></span>
              Online & Processing
            </div>
          </div>
        </div>
      </aside>

      {/* Main Area */}
      <main className="main-content">
        {/* Header */}
        <header className="header">
          <div>
            <h1 style={{ fontSize: '1.25rem', fontWeight: 600, margin: 0 }}>
              {activeTab === 'dashboard' ? 'Dashboard Overview' :
                activeTab === 'students' ? 'Student Data Management' : 'AI Performance Prediction'}
            </h1>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Welcome back, Administrator</span>
          </div>

          <div className="header-right">
            <div className="notification-bell">
              <Icons.Bell style={{ color: 'var(--text-secondary)' }} />
              <div className="notification-dot"></div>
            </div>
            <div className="header-divider"></div>
            <div className="user-profile" onClick={() => { setTempProfile(adminProfile); setIsEditingProfile(true); }}>
              <div className="user-info">
                <div className="user-name">{adminProfile.name}</div>
                <div className="user-role">{adminProfile.role}</div>
              </div>
              <div className="user-avatar"></div>
            </div>
          </div>
        </header>

        {/* Edit Profile Modal */}
        {isEditingProfile && (
          <div className="modal-overlay">
            <div className="modal-content">
              <h3 className="modal-title">Edit Profile</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '1rem' }}>
                <div>
                  <label className="text-sm text-muted">Name</label>
                  <input
                    className="input-field"
                    value={tempProfile.name}
                    onChange={e => setTempProfile({ ...tempProfile, name: e.target.value })}
                  />
                </div>
                <div>
                  <label className="text-sm text-muted">Role</label>
                  <input
                    className="input-field"
                    value={tempProfile.role}
                    onChange={e => setTempProfile({ ...tempProfile, role: e.target.value })}
                  />
                </div>
                <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end', marginTop: '0.5rem' }}>
                  <button className="btn btn-outline" onClick={() => setIsEditingProfile(false)}>Cancel</button>
                  <button className="btn btn-primary" onClick={() => { setAdminProfile(tempProfile); setIsEditingProfile(false); }}>Save Changes</button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Content Scroll Area */}
        <div className="scroll-area">
          {activeTab === 'dashboard' && <DashboardOverview students={students} />}
          {activeTab === 'students' && <StudentAdmin students={students} onUpdate={handleUpdate} onUpload={handleUpload} onRecalculate={handleRecalculate} loading={loading} />}
          {activeTab === 'predictions' && <PredictionsView students={students} />}
        </div>
      </main>
    </div>
  );
}

function SidebarItem({ icon, label, active, onClick }) {
  return (
    <button
      onClick={onClick}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        width: '100%',
        padding: '0.75rem 1rem',
        background: active ? 'rgba(99, 102, 241, 0.1)' : 'transparent',
        color: active ? 'var(--accent-primary)' : 'var(--text-secondary)',
        border: 'none',
        borderRadius: '8px',
        cursor: 'pointer',
        fontSize: '0.9rem',
        fontWeight: active ? 600 : 500,
        transition: 'all 0.2s'
      }}
    >
      {icon}
      {label}
    </button>
  );
}

function DashboardOverview({ students }) {
  const avgGPA = (students.reduce((a, b) => a + (b.predicted_gpa || 0), 0) / (students.length || 1)).toFixed(2);
  const riskCount = students.filter(s => ['High', 'Critical'].includes(s.risk_level)).length;

  return (
    <div>
      <div className="grid-cols-3 mb-4">
        <MetricCard label="Total Students Enrolled" value={students.length} subtext="+12% from last semester" color="text-primary" />
        <MetricCard label="Average Predicted GPA" value={avgGPA} subtext="Consistent with past trends" color="text-primary" />
        <MetricCard label="At-Risk Students" value={riskCount} subtext="Requires immediate attention" color="text-danger" />
      </div>

      <div className="grid-cols-2">
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Performance Distribution</h3>
          </div>
          <div style={{ height: '200px', display: 'flex', alignItems: 'flex-end', gap: '1rem', paddingBottom: '1rem' }}>
            {/* Simple Bar Chart Visualization */}
            {[30, 45, 60, 40, 70, 85, 55, 65, 90, 75].map((h, i) => (
              <div key={i} style={{ flex: 1, background: `linear-gradient(to top, var(--accent-primary), rgba(99, 102, 241, 0.2))`, height: `${h}%`, borderRadius: '4px 4px 0 0', opacity: 0.8 }}></div>
            ))}
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Recent LLM Insights</h3>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {students.slice(0, 3).map(s => (
              <div key={s.id} style={{ display: 'flex', gap: '1rem', padding: '0.75rem', borderRadius: '8px', background: 'rgba(255,255,255,0.03)' }}>
                <div style={{ minWidth: '4px', background: s.risk_level === 'Critical' ? 'var(--danger)' : 'var(--success)', borderRadius: '2px' }}></div>
                <div>
                  <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{s.name}</div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
                    {s.prediction_explanation ? s.prediction_explanation.substring(0, 80) + "..." : "Processing data..."}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function MetricCard({ label, value, subtext, color }) {
  return (
    <div className="card">
      <h4 style={{ margin: 0, fontSize: '0.875rem', color: 'var(--text-secondary)', fontWeight: 500 }}>{label}</h4>
      <div className={color} style={{ fontSize: '2.25rem', fontWeight: 700, margin: '0.5rem 0' }}>{value}</div>
      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{subtext}</div>
    </div>
  );
}

function StudentAdmin({ students, onUpdate, onUpload, onRecalculate, loading }) {
  const fileRef = useRef(null);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({});

  const startEdit = (s) => { setEditing(s.id); setForm(s); };
  const save = async () => { await onUpdate(editing, form); setEditing(null); };

  return (
    <div className="card">
      <div className="card-header">
        <div>
          <h3 className="card-title">Student Registry</h3>
          <p className="text-sm text-muted">Update records to trigger real-time AI re-evaluation.</p>
        </div>
        <div style={{ display: 'flex', gap: '1rem' }}>
          <button className="btn btn-outline" onClick={onRecalculate} disabled={loading}>
            <Icons.Brain /> {loading ? "Processing..." : "Recalculate AI"}
          </button>
          <input type="file" ref={fileRef} hidden accept=".csv" onChange={(e) => e.target.files[0] && onUpload(e.target.files[0])} />
          <button className="btn btn-primary" onClick={() => fileRef.current.click()} disabled={loading}>
            <Icons.Upload /> {loading ? "Uploading..." : "Import CSV"}
          </button>
        </div>
      </div>

      <table className="data-table">
        <thead>
          <tr>
            <th>Name</th>
            <th>Attendance</th>
            <th>Behavior Score</th>
            <th>Study Hours/Week</th>
            <th>Risk Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {students.map(s => (
            <tr key={s.id}>
              <td style={{ fontWeight: 500 }}>{s.name}</td>
              <td>
                {editing === s.id ?
                  <input className="input-field" type="number" style={{ width: '80px', padding: '0.25rem' }} value={form.attendance} onChange={e => setForm({ ...form, attendance: parseFloat(e.target.value) })} />
                  : s.attendance + '%'
                }
              </td>
              <td>
                {editing === s.id ?
                  <input className="input-field" type="number" style={{ width: '80px', padding: '0.25rem' }} value={form.behavior_score} onChange={e => setForm({ ...form, behavior_score: parseFloat(e.target.value) })} />
                  : s.behavior_score
                }
              </td>
              <td>
                {editing === s.id ?
                  <input className="input-field" type="number" style={{ width: '80px', padding: '0.25rem' }} value={form.study_hours} onChange={e => setForm({ ...form, study_hours: parseFloat(e.target.value) })} />
                  : s.study_hours
                }
              </td>
              <td>
                <span className={`badge badge-${s.risk_level === 'Unknown' ? 'low' : s.risk_level.toLowerCase()}`}>
                  {s.risk_level}
                </span>
              </td>
              <td>
                {editing === s.id ?
                  <button className="btn btn-primary" style={{ padding: '0.25rem 0.5rem', fontSize: '0.75rem' }} onClick={save}><Icons.Check /> Save</button>
                  : <button className="btn btn-outline" style={{ padding: '0.25rem 0.5rem', fontSize: '0.75rem' }} onClick={() => startEdit(s)}>Edit</button>
                }
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function PredictionsView({ students }) {
  const [selected, setSelected] = useState(students[0] || null);

  // Auto-select first if available and none selected
  if (!selected && students.length > 0) setSelected(students[0]);

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '300px 1fr', gap: '2rem', height: '100%' }}>
      {/* List Column */}
      <div className="card" style={{ padding: '0', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
        <div style={{ padding: '1rem', borderBottom: '1px solid var(--border-light)' }}>
          <div style={{ position: 'relative' }}>
            <Icons.Search style={{ position: 'absolute', left: 10, top: 10, color: 'var(--text-secondary)' }} />
            <input className="input-field" placeholder="Search students..." style={{ paddingLeft: '2.5rem' }} />
          </div>
        </div>
        <div style={{ overflowY: 'auto', flex: 1 }}>
          {students.map(s => (
            <div
              key={s.id}
              onClick={() => setSelected(s)}
              style={{
                padding: '1rem',
                borderBottom: '1px solid var(--border-light)',
                cursor: 'pointer',
                background: selected?.id === s.id ? 'var(--bg-card)' : 'transparent',
                borderLeft: selected?.id === s.id ? '3px solid var(--accent-primary)' : '3px solid transparent'
              }}
            >
              <div style={{ fontWeight: 600, color: selected?.id === s.id ? 'white' : 'var(--text-primary)' }}>{s.name}</div>
              <div style={{ fontSize: '0.8rem', color: s.risk_level === 'Critical' ? 'var(--danger)' : 'var(--text-secondary)' }}>{s.risk_level} Risk</div>
            </div>
          ))}
        </div>
      </div>

      {/* Details Column */}
      <div style={{ overflowY: 'auto' }}>
        {selected ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            {/* Header Card */}
            <div className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <h2 style={{ margin: 0, fontSize: '1.5rem' }}>{selected.name}</h2>
                <p className="text-muted" style={{ margin: '0.25rem 0 0 0' }}>Student ID: #{selected.id}</p>
              </div>
              <div style={{ textAlign: 'center' }}>
                <div className="text-muted text-xs uppercase font-bold">Predicted GPA</div>
                <div style={{ fontSize: '2.5rem', fontWeight: 800, color: 'var(--accent-primary)', lineHeight: 1 }}>{selected.predicted_gpa}</div>
              </div>
            </div>

            <div className="grid-cols-2">
              {/* Risk Module */}
              <div className="card" style={{ borderColor: selected.risk_level === 'Critical' ? 'var(--danger)' : 'var(--border-light)' }}>
                <div className="card-header">
                  <h3 className="card-title" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: selected.risk_level === 'Critical' ? 'var(--danger)' : 'var(--success)' }}></span>
                    Risk Assessment
                  </h3>
                </div>
                <div style={{ fontSize: '1.1rem', marginBottom: '1rem' }}>
                  Logic: <span style={{ fontWeight: 'bold' }}>{(selected.risk_probability * 100).toFixed(0)}% Probability</span> of academic difficulty.
                </div>
                <div style={{ background: 'var(--bg-app)', height: '10px', borderRadius: '5px', overflow: 'hidden' }}>
                  <div style={{ width: `${selected.risk_probability * 100}%`, background: selected.risk_level === 'Critical' ? 'var(--danger)' : 'var(--success)', height: '100%' }}></div>
                </div>
              </div>

              {/* Factors Module */}
              <div className="card">
                <div className="card-header">
                  <h3 className="card-title">Key Factors</h3>
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                  <div className="badge badge-medium">Attendance: {selected.attendance}%</div>
                  <div className="badge badge-medium">Study: {selected.study_hours} hrs/wk</div>
                  <div className="badge badge-medium">Behavior: {selected.behavior_score}</div>
                </div>
              </div>
            </div>

            {/* AI Insights - Chat Bubble Style */}
            <div className="card" style={{ background: 'linear-gradient(145deg, var(--bg-panel), #1e293b)' }}>
              <div className="card-header">
                <h3 className="card-title" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <Icons.Brain style={{ color: 'var(--accent-secondary)' }} />
                  Explanation & Recommendations
                </h3>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div style={{ display: 'flex', gap: '1rem' }}>
                  <div style={{ minWidth: '40px', height: '40px', borderRadius: '50%', background: 'var(--accent-secondary)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 'bold' }}>AI</div>
                  <div style={{ background: 'var(--bg-app)', padding: '1rem', borderRadius: '0 12px 12px 12px', border: '1px solid var(--border-light)' }}>
                    <p style={{ margin: '0 0 0.5rem 0', fontWeight: 600, color: 'var(--accent-primary)' }}>Performance Analysis</p>
                    <p style={{ margin: 0, lineHeight: '1.6', fontSize: '0.95rem' }}>
                      {selected.prediction_explanation}
                    </p>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '1rem' }}>
                  <div style={{ minWidth: '40px', height: '40px', borderRadius: '50%', background: 'var(--success)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 'bold' }}>✓</div>
                  <div style={{ background: 'rgba(16, 185, 129, 0.05)', padding: '1rem', borderRadius: '0 12px 12px 12px', border: '1px solid rgba(16, 185, 129, 0.2)' }}>
                    <p style={{ margin: '0 0 0.5rem 0', fontWeight: 600, color: 'var(--success)' }}>Action Plan</p>
                    <p style={{ margin: 0, lineHeight: '1.6', fontSize: '0.95rem' }}>
                      {selected.study_recommendation}
                    </p>
                  </div>
                </div>
              </div>
            </div>

          </div>
        ) : (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: 'var(--text-muted)' }}>
            Select a student to view details
          </div>
        )}
      </div>
    </div>
  );
}
