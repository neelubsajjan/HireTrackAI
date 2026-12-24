import { useState } from 'react';
import { ArrowRight, BookOpenCheck, BrainCircuit, Check, CircleHelp, ClipboardCheck, Lightbulb, LoaderCircle, Search, Sparkles, Target, X } from 'lucide-react';
import api, { getErrorMessage } from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { Alert as Message, EmptyState } from '../components/ui.jsx';

function SkillList({ title, skills, icon: Icon, tone }) {
  return <div className="skill-group"><div className="skill-group-title"><span className={`skill-icon skill-${tone}`}><Icon size={16} /></span><strong>{title}</strong><span className="skill-count">{skills.length}</span></div>{skills.length ? <div className="skill-chips">{skills.map((skill) => <span className={`skill-chip chip-${tone}`} key={skill}>{tone === 'match' && <Check size={12} />}{tone === 'missing' && <X size={12} />}{skill}</span>)}</div> : <p className="subtle-copy">No items identified.</p>}</div>;
}

export default function AnalyzerPage() {
  const { user } = useAuth();
  const [description, setDescription] = useState('');
  const [skills, setSkills] = useState((user?.skills || []).join(', '));
  const [analysis, setAnalysis] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setError('');
    setAnalysis(null);
    setLoading(true);
    try {
      const { data } = await api.post('/ai/analyze-job', { jobDescription: description, skills: skills.split(',').map((skill) => skill.trim()).filter(Boolean) });
      setAnalysis(data.analysis);
    } catch (reason) { setError(getErrorMessage(reason)); }
    finally { setLoading(false); }
  }

  return <div className="page-wrap">
    <section className="welcome-row"><div className="page-heading"><span className="eyebrow">A LITTLE MORE CLARITY</span><h1>AI job analyzer</h1><p>Understand the role, see where you align, and choose what to work on next.</p></div><span className="page-feature-icon"><Sparkles size={22} /></span></section>
    <div className="tool-layout">
      <form className="card tool-form" onSubmit={submit}><div className="tool-form-head"><span className="tool-icon"><Search size={19} /></span><div><h2>Explore a job description</h2><p>Paste a listing to get a thoughtful breakdown.</p></div></div><label className="field-label">Job description<textarea value={description} onChange={(event) => setDescription(event.target.value)} rows="13" minLength="30" maxLength="12000" required placeholder="Paste the job description here — responsibilities, requirements, and all…" /><span className="field-helper">{description.length.toLocaleString()} / 12,000 characters · At least 30 characters</span></label><label className="field-label">Your skills <span className="optional-label">optional</span><input value={skills} onChange={(event) => setSkills(event.target.value)} placeholder="React, Python, communication…" /><span className="field-helper">Separate skills with commas. We prefilled your profile skills.</span></label><Message>{error}</Message><button className="button button-primary full-button" disabled={loading}>{loading ? <><LoaderCircle size={17} className="spin" /> Analyzing the role…</> : <><Sparkles size={16} /> Analyze job description <ArrowRight size={16} /></>}</button><p className="privacy-note"><CircleHelp size={13} /> Your job description is only sent to the configured AI provider for this request.</p></form>
      {!analysis ? <section className="card analyzer-intro">{loading ? <div className="analysis-loading"><div className="loading-orbit"><Sparkles size={24} /></div><h2>Reading between the lines</h2><p>We’re organizing the role requirements and comparing them with your skills.</p><div className="loading-steps"><span className="step-active">Reviewing role</span><i /><span>Comparing skills</span><i /><span>Preparing guidance</span></div></div> : <EmptyState icon={BrainCircuit} title="A clearer picture starts here" description="Your analysis will include key requirements, a transparent skills comparison, and practical next steps." />}</section> : <div className="analysis-results">
        <section className="card match-card"><div className="result-card-head"><div><span className="eyebrow">SKILLS SNAPSHOT</span><h2>Your alignment at a glance</h2></div><span className="match-label"><Target size={14} /> Based on listed skills</span></div><div className="match-score-row"><div className="match-score"><strong>{analysis.matchPercentage}<small>%</small></strong><span>skills matched</span></div><div className="match-bar-wrap"><div className="match-bar"><span style={{ width: `${analysis.matchPercentage}%` }} /></div><div className="match-bar-caption"><span>{analysis.matchingSkills.length} matching</span><span>{analysis.missingSkills.length} to explore</span></div><p>This compares exact listed skill names only. It’s a guide—not a measure of your overall fit or chances.</p></div></div><div className="skills-grid"><SkillList title="Skills you have" skills={analysis.matchingSkills} icon={Check} tone="match" /><SkillList title="Skills to explore" skills={analysis.missingSkills} icon={X} tone="missing" /></div></section>
        <section className="card result-detail"><div className="section-head"><div><h2><BookOpenCheck size={18} /> Role requirements</h2><p>What this listing calls for</p></div></div><div className="result-two-col"><SkillList title="Technical skills" skills={analysis.technicalSkills} icon={BrainCircuit} tone="blue" /><SkillList title="Soft skills" skills={analysis.softSkills} icon={Sparkles} tone="violet" /></div><div className="qualifications-block"><h3><ClipboardCheck size={16} /> Qualifications & experience</h3>{analysis.qualifications.length ? <ul className="recommendation-list">{analysis.qualifications.map((item, index) => <li key={index}><span className="list-check"><Check size={13} /></span>{item}</li>)}</ul> : <p className="subtle-copy">No specific qualifications were identified.</p>}</div></section>
        <section className="card result-detail recommendations-card"><div className="section-head"><div><h2><Lightbulb size={18} /> Your next steps</h2><p>Actionable ways to prepare</p></div></div><div className="result-two-col"><div><h3 className="recommendation-heading">Worth learning</h3>{analysis.learningRecommendations.length ? <ul className="recommendation-list">{analysis.learningRecommendations.map((item, index) => <li key={index}><span className="list-number">{index + 1}</span>{item}</li>)}</ul> : <p className="subtle-copy">No specific learning suggestions this time.</p>}</div><div><h3 className="recommendation-heading">Preparation ideas</h3>{analysis.preparationRecommendations.length ? <ul className="recommendation-list">{analysis.preparationRecommendations.map((item, index) => <li key={index}><span className="list-number">{index + 1}</span>{item}</li>)}</ul> : <p className="subtle-copy">No specific preparation suggestions this time.</p>}</div></div><p className="disclaimer"><CircleHelp size={14} /> AI-generated guidance can be incomplete. Review requirements against the original job listing; no match score guarantees a hiring outcome.</p></section>
      </div>}
    </div>
  </div>;
}
