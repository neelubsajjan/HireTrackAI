import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowDownUp, BriefcaseBusiness, CalendarDays, ExternalLink, FilePlus2, MapPin, Pencil, Plus, Search, Trash2, X } from 'lucide-react';
import api, { getErrorMessage } from '../services/api.js';
import Modal from '../components/Modal.jsx';
import { Alert, EmptyState, Loading, StatusBadge } from '../components/ui.jsx';
import { formatDate } from '../utils/format.js';

const EMPTY_FORM = {
  companyName: '', jobTitle: '', description: '', jobType: 'Full-time', location: '',
  applicationDate: new Date().toISOString().slice(0, 10), deadline: '', interviewDate: '',
  status: 'Applied', jobUrl: '', notes: ''
};
const STATUSES = ['Applied', 'Assessment', 'Interview', 'Offered', 'Rejected'];
const TYPES = ['Full-time', 'Part-time', 'Internship', 'Contract', 'Remote'];

function toDateInput(value) {
  return value ? new Date(value).toISOString().slice(0, 10) : '';
}

function toLocalDateTimeInput(value) {
  if (!value) return '';
  const date = new Date(value);
  const pad = (part) => String(part).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export default function ApplicationsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [applications, setApplications] = useState([]);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [sort, setSort] = useState('newest');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);

  const loadApplications = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get('/applications', { params: { search: search || undefined, status: status || undefined, sort } });
      setApplications(data.applications);
    } catch (reason) { setError(getErrorMessage(reason)); }
    finally { setLoading(false); }
  }, [search, status, sort]);

  useEffect(() => { loadApplications(); }, [loadApplications]);
  useEffect(() => {
    if (searchParams.get('new') === '1') {
      openNew();
      setSearchParams({}, { replace: true });
    }
  }, [searchParams, setSearchParams]);

  function openNew() { setEditing(null); setForm({ ...EMPTY_FORM, applicationDate: new Date().toISOString().slice(0, 10) }); setError(''); setModal(true); }
  function openEdit(item) {
    setEditing(item._id);
    setForm({ ...EMPTY_FORM, ...item, applicationDate: toDateInput(item.applicationDate), deadline: toDateInput(item.deadline), interviewDate: toLocalDateTimeInput(item.interviewDate) });
    setError('');
    setModal(true);
  }
  function update(event) { setForm((current) => ({ ...current, [event.target.name]: event.target.value })); }

  async function submit(event) {
    event.preventDefault();
    setSaving(true);
    setError('');
    try {
      const payload = { ...form, deadline: form.deadline || null, interviewDate: form.interviewDate ? new Date(form.interviewDate).toISOString() : null };
      if (editing) await api.put(`/applications/${editing}`, payload);
      else await api.post('/applications', payload);
      setModal(false);
      await loadApplications();
    } catch (reason) { setError(getErrorMessage(reason)); }
    finally { setSaving(false); }
  }

  async function remove(item) {
    if (!window.confirm(`Delete the ${item.jobTitle} application at ${item.companyName}?`)) return;
    try { await api.delete(`/applications/${item._id}`); await loadApplications(); }
    catch (reason) { setError(getErrorMessage(reason)); }
  }

  return <div className="page-wrap">
    <section className="welcome-row"><div className="page-heading"><span className="eyebrow">YOUR OPPORTUNITIES</span><h1>Applications</h1><p>Keep every opportunity moving in the right direction.</p></div><button className="button button-primary" onClick={openNew}><Plus size={17} /> Add application</button></section>
    <section className="card application-toolbar"><label className="search-field"><Search size={17} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search companies…" aria-label="Search companies" />{search && <button className="icon-button search-clear" onClick={() => setSearch('')} aria-label="Clear search"><X size={15} /></button>}</label><label className="toolbar-select"><span>Status</span><select value={status} onChange={(event) => setStatus(event.target.value)}><option value="">All statuses</option>{STATUSES.map((item) => <option key={item}>{item}</option>)}</select></label><label className="toolbar-select"><ArrowDownUp size={15} /><select value={sort} onChange={(event) => setSort(event.target.value)} aria-label="Sort applications"><option value="newest">Newest first</option><option value="oldest">Oldest first</option><option value="company">Company A–Z</option></select></label><span className="results-count">{applications.length} {applications.length === 1 ? 'application' : 'applications'}</span></section>
    <Alert>{error && !modal ? error : ''}</Alert>
    {loading ? <Loading label="Loading applications…" /> : applications.length ? <section className="card applications-card"><div className="table-scroll"><table className="applications-table"><thead><tr><th>Company / role</th><th>Type & location</th><th>Applied on</th><th>Status</th><th>Next date</th><th><span className="sr-only">Actions</span></th></tr></thead><tbody>{applications.map((item) => <tr key={item._id}><td><div className="table-company"><span className="company-avatar">{item.companyName.slice(0, 1).toUpperCase()}</span><div><strong>{item.companyName}</strong><span>{item.jobTitle}</span></div></div></td><td><span className="cell-primary">{item.jobType}</span><span className="cell-secondary">{item.location ? <><MapPin size={12} /> {item.location}</> : '—'}</span></td><td>{formatDate(item.applicationDate)}</td><td><StatusBadge status={item.status} /></td><td>{item.interviewDate ? <span className="next-date"><CalendarDays size={13} />{formatDate(item.interviewDate, { month: 'short', day: 'numeric' })}</span> : item.deadline ? <span className="next-date deadline-date">{formatDate(item.deadline, { month: 'short', day: 'numeric' })}</span> : '—'}</td><td><div className="row-actions">{item.jobUrl && <a className="icon-button" href={item.jobUrl} target="_blank" rel="noreferrer" title="Open job listing"><ExternalLink size={15} /></a>}<button className="icon-button" onClick={() => openEdit(item)} aria-label={`Edit ${item.companyName} application`}><Pencil size={15} /></button><button className="icon-button delete-action" onClick={() => remove(item)} aria-label={`Delete ${item.companyName} application`}><Trash2 size={15} /></button></div></td></tr>)}</tbody></table></div></section> : <section className="card applications-empty"><EmptyState icon={search || status ? Search : BriefcaseBusiness} title={search || status ? 'No matching applications' : 'Your next opportunity starts here'} description={search || status ? 'Try another search or clear the current filters.' : 'Add jobs and internships to build a clear picture of your search.'} action={search || status ? <button className="button button-soft" onClick={() => { setSearch(''); setStatus(''); }}>Clear filters</button> : <button className="button button-primary" onClick={openNew}><FilePlus2 size={16} /> Add your first application</button>} /></section>}
    <div className="application-tip"><span><BriefcaseBusiness size={15} /></span> Tip: add interview dates to see what’s coming up on your dashboard. <Link to="/interview-prep">Get ready <span>→</span></Link></div>
    {modal && <Modal title={editing ? 'Edit application' : 'Add an application'} onClose={() => setModal(false)} wide><form className="application-form" onSubmit={submit}>
      <Alert>{error}</Alert><div className="form-grid"><label className="field-label">Company name *<input name="companyName" value={form.companyName} onChange={update} placeholder="e.g. Acme Inc." required maxLength="120" /></label><label className="field-label">Job title *<input name="jobTitle" value={form.jobTitle} onChange={update} placeholder="e.g. Product design intern" required maxLength="120" /></label>
      <label className="field-label">Job type<select name="jobType" value={form.jobType} onChange={update}>{TYPES.map((type) => <option key={type}>{type}</option>)}</select></label><label className="field-label">Location<input name="location" value={form.location} onChange={update} placeholder="e.g. Bengaluru · Hybrid" maxLength="160" /></label>
      <label className="field-label">Application date<input type="date" name="applicationDate" value={form.applicationDate} onChange={update} required /></label><label className="field-label">Application status<select name="status" value={form.status} onChange={update}>{STATUSES.map((item) => <option key={item}>{item}</option>)}</select></label>
      <label className="field-label">Application deadline<input type="date" name="deadline" value={form.deadline} onChange={update} /></label><label className="field-label">Interview date & time<input type="datetime-local" name="interviewDate" value={form.interviewDate} onChange={update} /></label>
      <label className="field-label form-span">Job posting URL<input type="url" name="jobUrl" value={form.jobUrl} onChange={update} placeholder="https://…" /></label><label className="field-label form-span">Job description<textarea name="description" rows="3" value={form.description} onChange={update} placeholder="What are they looking for?" maxLength="12000" /></label><label className="field-label form-span">Notes<textarea name="notes" rows="3" value={form.notes} onChange={update} placeholder="A reminder, contact, or follow-up note…" maxLength="5000" /></label></div>
      <div className="modal-actions"><button type="button" className="button button-ghost" onClick={() => setModal(false)}>Cancel</button><button className="button button-primary" disabled={saving}>{saving ? 'Saving…' : editing ? 'Save changes' : 'Add application'}</button></div>
    </form></Modal>}
  </div>;
}
