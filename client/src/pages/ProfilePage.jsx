import { useEffect, useState } from 'react';
import { ArrowLeft, Check, CircleHelp, Mail, Save, UserRound } from 'lucide-react';
import { Link } from 'react-router-dom';
import api, { getErrorMessage } from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { Alert, Loading } from '../components/ui.jsx';
import { initials } from '../utils/format.js';

const listFields = ['skills', 'preferredRoles', 'careerInterests'];
function joinList(value) { return Array.isArray(value) ? value.join(', ') : ''; }
function splitList(value) { return value.split(',').map((item) => item.trim()).filter(Boolean); }

export default function ProfilePage() {
  const { user, setUser } = useAuth();
  const [form, setForm] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    api.get('/profile').then(({ data }) => {
      const profile = { ...data.user };
      listFields.forEach((field) => { profile[field] = joinList(profile[field]); });
      setForm(profile);
    }).catch((reason) => setError(getErrorMessage(reason))).finally(() => setLoading(false));
  }, []);

  function update(event) { setForm({ ...form, [event.target.name]: event.target.value }); setSuccess(''); }
  async function submit(event) {
    event.preventDefault();
    setError('');
    setSuccess('');
    setSaving(true);
    const payload = { ...form };
    listFields.forEach((field) => { payload[field] = splitList(form[field]); });
    payload.graduationYear = form.graduationYear ? Number(form.graduationYear) : null;
    try {
      const { data } = await api.put('/profile', payload);
      setUser(data.user);
      setSuccess('Your profile has been saved.');
      listFields.forEach((field) => { data.user[field] = joinList(data.user[field]); });
      setForm(data.user);
    } catch (reason) { setError(getErrorMessage(reason)); }
    finally { setSaving(false); }
  }

  if (loading) return <Loading label="Loading your profile…" />;
  if (!form) return <div className="page-wrap"><Alert>{error}</Alert></div>;
  return <div className="page-wrap profile-page">
    <div className="profile-back"><Link to="/"><ArrowLeft size={15} /> Back to overview</Link></div>
    <section className="profile-hero card"><span className="profile-hero-avatar">{initials(user?.name)}</span><div><span className="eyebrow">YOUR SPACE</span><h1>Profile & preferences</h1><p>Keep your details up to date to make your career workspace feel like yours.</p></div></section>
    <form className="card profile-form" onSubmit={submit}><div className="section-head profile-section-head"><div><h2><UserRound size={18} /> Personal details</h2><p>How we’ll recognize and reach you</p></div></div><Alert>{error}</Alert>{success && <Alert tone="success">{success}</Alert>}<div className="form-grid">
      <label className="field-label">Full name<input name="name" value={form.name || ''} onChange={update} required minLength="2" maxLength="80" /></label><label className="field-label">Email address<div className="input-icon input-readonly"><Mail size={16} /><input type="email" value={form.email || ''} readOnly aria-describedby="email-note" /></div><span id="email-note" className="field-helper">Email changes aren’t available here.</span></label><label className="field-label">Phone number <span className="optional-label">optional</span><input name="phone" type="tel" value={form.phone || ''} onChange={update} maxLength="30" placeholder="+1 555 0100" /></label><label className="field-label">Education<input name="education" value={form.education || ''} onChange={update} maxLength="120" placeholder="e.g. B.Tech in Computer Science" /></label><label className="field-label">College / university<input name="college" value={form.college || ''} onChange={update} maxLength="160" placeholder="Your institution" /></label><label className="field-label">Graduation year<input name="graduationYear" type="number" min="1950" max="2100" value={form.graduationYear || ''} onChange={update} placeholder="e.g. 2027" /></label>
      <label className="field-label form-span">Technical skills<input name="skills" value={form.skills || ''} onChange={update} placeholder="React, Python, SQL…" /><span className="field-helper">Comma-separated. Used to personalize your job analysis.</span></label><label className="field-label form-span">Preferred roles<input name="preferredRoles" value={form.preferredRoles || ''} onChange={update} placeholder="Frontend developer, UX designer…" /></label><label className="field-label form-span">Career interests<input name="careerInterests" value={form.careerInterests || ''} onChange={update} placeholder="Accessibility, climate tech, product…" /></label>
    </div><div className="profile-footer"><p><CircleHelp size={14} /> Your profile details are only visible to you.</p><button className="button button-primary" disabled={saving}>{saving ? 'Saving…' : <><Save size={16} /> Save changes</>}</button></div></form>
  </div>;
}
