import { useState } from 'react';
import { ArrowRight, Bookmark, BrainCircuit, Building2, CheckCircle2, ChevronDown, CircleHelp, ClipboardList, LoaderCircle, MessageCircle, RotateCcw, Sparkles } from 'lucide-react';
import api, { getErrorMessage } from '../services/api.js';
import { Alert, EmptyState } from '../components/ui.jsx';

export default function InterviewPrepPage() {
  const [form, setForm] = useState({ role: '', company: '', interviewType: 'Mixed', difficulty: 'Medium' });
  const [questions, setQuestions] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [expanded, setExpanded] = useState({});
  const [saved, setSaved] = useState({});

  async function submit(event) {
    event.preventDefault();
    setLoading(true);
    setError('');
    setQuestions([]);
    try {
      const { data } = await api.post('/ai/interview-questions', form);
      setQuestions(data.questions);
      setExpanded({});
      setSaved({});
    } catch (reason) { setError(getErrorMessage(reason)); }
    finally { setLoading(false); }
  }

  return <div className="page-wrap">
    <section className="welcome-row"><div className="page-heading"><span className="eyebrow">PRACTICE WITH PURPOSE</span><h1>Interview preparation</h1><p>Build a little more confidence before the conversation begins.</p></div><span className="page-feature-icon prep-feature"><MessageCircle size={22} /></span></section>
    <div className={`prep-layout ${questions.length ? 'prep-has-results' : ''}`}>
      <form className="card tool-form prep-form" onSubmit={submit}><div className="tool-form-head"><span className="tool-icon prep-tool-icon"><BrainCircuit size={19} /></span><div><h2>Shape your practice</h2><p>Tell us what you’re preparing for.</p></div></div><label className="field-label">Job role<input required minLength="2" maxLength="120" value={form.role} onChange={(event) => setForm({ ...form, role: event.target.value })} placeholder="e.g. Frontend developer" /></label><label className="field-label">Company or industry <span className="optional-label">optional</span><div className="input-icon"><Building2 size={16} /><input maxLength="120" value={form.company} onChange={(event) => setForm({ ...form, company: event.target.value })} placeholder="e.g. Fintech, Acme Inc." /></div></label><label className="field-label">Interview type<select value={form.interviewType} onChange={(event) => setForm({ ...form, interviewType: event.target.value })}><option>Technical</option><option>HR</option><option>Mixed</option></select></label><label className="field-label">Difficulty<select value={form.difficulty} onChange={(event) => setForm({ ...form, difficulty: event.target.value })}><option>Easy</option><option>Medium</option><option>Hard</option></select></label><Alert>{error}</Alert><button className="button button-primary full-button" disabled={loading}>{loading ? <><LoaderCircle className="spin" size={17} /> Preparing questions…</> : <><Sparkles size={16} /> Generate questions <ArrowRight size={16} /></>}</button><p className="privacy-note"><CircleHelp size={13} /> AI-generated questions are prompts for practice, not predictions.</p></form>
      <section className="prep-results">{loading ? <div className="card prep-empty"><div className="analysis-loading"><div className="loading-orbit"><Sparkles size={23} /></div><h2>Setting up your practice</h2><p>Putting together questions for a {form.difficulty.toLowerCase()} {form.interviewType.toLowerCase()} interview.</p></div></div> : questions.length ? <><div className="questions-heading"><div><span className="eyebrow">YOUR PRACTICE SET</span><h2>{questions.length} questions to get you thinking</h2><p>{form.role}{form.company && ` · ${form.company}`} · {form.interviewType} · {form.difficulty}</p></div><button className="button button-ghost regenerate-button" onClick={submit}><RotateCcw size={15} /> Try another set</button></div><div className="question-list">{questions.map((item, index) => <article className="card question-card" key={`${index}-${item.question}`}><div className="question-top"><span className="question-number">{String(index + 1).padStart(2, '0')}</span><span className="topic-tag">{item.topic}</span><button className={`icon-button save-question ${saved[index] ? 'is-saved' : ''}`} onClick={() => setSaved({ ...saved, [index]: !saved[index] })} aria-label={saved[index] ? 'Unsave question' : 'Save question'}><Bookmark size={16} fill={saved[index] ? 'currentColor' : 'none'} /></button></div><h3>{item.question}</h3><button className="answer-toggle" onClick={() => setExpanded({ ...expanded, [index]: !expanded[index] })}>{expanded[index] ? 'Hide answer points' : 'Review answer points'} <ChevronDown size={15} className={expanded[index] ? 'rotate-icon' : ''} /></button>{expanded[index] && <div className="answer-panel"><div className="answer-panel-title"><ClipboardList size={15} /> Consider covering</div>{item.answerPoints.length ? <ul>{item.answerPoints.map((point, pointIndex) => <li key={pointIndex}><CheckCircle2 size={14} />{point}</li>)}</ul> : <p>Structure a clear, specific response with relevant examples.</p>}</div>}</article>)}</div></> : <div className="card prep-empty"><EmptyState icon={ClipboardList} title="Your practice set is waiting" description="Choose a role and interview style to get relevant questions and answer guidance." /></div>}</section>
    </div>
  </div>;
}
