import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { Activity, ArrowRight, BriefcaseBusiness, CheckCircle2, Eye, EyeOff, LockKeyhole, Mail, Sparkles, UserRound } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { Alert } from '../components/ui.jsx';
import { getErrorMessage } from '../services/api.js';

export default function AuthPage({ mode }) {
  const isRegister = mode === 'register';
  const { user, login, register } = useAuth();
  const navigate = useNavigate();
  const [values, setValues] = useState({ name: '', email: '', password: '', confirmPassword: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  if (user) return <Navigate to="/" replace />;

  function update(event) { setValues((current) => ({ ...current, [event.target.name]: event.target.value })); }

  async function submit(event) {
    event.preventDefault();
    setError('');
    if (isRegister && values.password !== values.confirmPassword) return setError('Your passwords do not match.');
    if (values.password.length < 8) return setError('Use a password with at least 8 characters.');
    setBusy(true);
    try {
      if (isRegister) await register(values);
      else await login({ email: values.email, password: values.password });
      navigate('/', { replace: true });
    } catch (requestError) { setError(getErrorMessage(requestError)); }
    finally { setBusy(false); }
  }

  return <div className="auth-page">
    <div className="auth-showcase"><div className="auth-brand"><div className="brand-mark"><Activity size={20} /></div><span>hiretrack<span className="brand-ai">.ai</span></span></div><div className="showcase-copy"><span className="eyebrow"><Sparkles size={14} /> YOUR CAREER, IN FOCUS</span><h1>Make your next<br />move a <em>great</em> one.</h1><p>One calm, clear space to track opportunities, prepare with confidence, and move your career forward.</p><div className="showcase-points"><span><CheckCircle2 size={17} /> Stay on top of every application</span><span><CheckCircle2 size={17} /> Prepare smarter with AI</span><span><CheckCircle2 size={17} /> See your progress as it happens</span></div></div><div className="showcase-quote"><div className="quote-stars">★★★★★</div><p>“A little more clarity makes a big difference.”</p><small>Built for your next chapter</small></div><div className="showcase-orb orb-one" /><div className="showcase-orb orb-two" /></div>
    <div className="auth-content"><div className="auth-form-wrap"><div className="auth-mobile-brand"><div className="brand-mark"><Activity size={19} /></div>hiretrack<span className="brand-ai">.ai</span></div><div className="form-heading"><span className="eyebrow">{isRegister ? 'GET STARTED' : 'WELCOME BACK'}</span><h2>{isRegister ? 'Create your account' : 'Welcome back'}</h2><p>{isRegister ? 'Start building momentum in your career.' : 'Sign in to pick up where you left off.'}</p></div><Alert>{error}</Alert>
      <form className="auth-form" onSubmit={submit} noValidate>
        {isRegister && <label className="field-label">Full name<div className="input-icon"><UserRound size={17} /><input autoComplete="name" name="name" value={values.name} onChange={update} placeholder="e.g. Alex Morgan" required minLength="2" maxLength="80" /></div></label>}
        <label className="field-label">Email address<div className="input-icon"><Mail size={17} /><input type="email" autoComplete="email" name="email" value={values.email} onChange={update} placeholder="you@example.com" required /></div></label>
        <label className="field-label">Password<div className="input-icon"><LockKeyhole size={17} /><input type={showPassword ? 'text' : 'password'} autoComplete={isRegister ? 'new-password' : 'current-password'} name="password" value={values.password} onChange={update} placeholder={isRegister ? 'At least 8 characters' : 'Enter your password'} required minLength="8" /><button type="button" className="password-toggle" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? 'Hide password' : 'Show password'}>{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button></div></label>
        {isRegister && <label className="field-label">Confirm password<div className="input-icon"><LockKeyhole size={17} /><input type={showPassword ? 'text' : 'password'} autoComplete="new-password" name="confirmPassword" value={values.confirmPassword} onChange={update} placeholder="Re-enter your password" required /></div></label>}
        {!isRegister && <div className="form-inline-note"><span>Protected with secure authentication</span><LockKeyhole size={14} /></div>}
        <button className="button button-primary auth-submit" disabled={busy}>{busy ? 'Please wait…' : isRegister ? 'Create account' : 'Sign in'}{!busy && <ArrowRight size={17} />}</button>
      </form><p className="auth-switch">{isRegister ? 'Already have an account?' : 'New to HireTrack AI?'} <Link to={isRegister ? '/login' : '/register'}>{isRegister ? 'Sign in' : 'Create an account'}</Link></p>
      <div className="auth-security"><BriefcaseBusiness size={15} /> Your opportunities stay private to you.</div></div><div className="auth-bottom">© {new Date().getFullYear()} HireTrack AI</div></div>
  </div>;
}
