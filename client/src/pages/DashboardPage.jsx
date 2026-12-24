import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowDownRight, ArrowRight, ArrowUpRight, BriefcaseBusiness, CalendarDays, CircleCheck, Clock3, Plus, Sparkles, Target, TrendingUp } from 'lucide-react';
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip, Bar, BarChart, CartesianGrid, XAxis, YAxis } from 'recharts';
import api, { getErrorMessage } from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { EmptyState, Loading, StatusBadge } from '../components/ui.jsx';
import { formatDate } from '../utils/format.js';

const palette = { Applied: '#5271e8', Assessment: '#9271ed', Interview: '#f3a64a', Offered: '#35b68a', Rejected: '#e47b83' };

export default function DashboardPage() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/dashboard/stats').then(({ data: response }) => setData(response)).catch((reason) => setError(getErrorMessage(reason)));
  }, []);

  if (error) return <div className="page-wrap"><div className="page-heading"><span className="eyebrow">OVERVIEW</span><h1>Good to have you back, {user?.name?.split(' ')[0]}.</h1></div><div className="alert alert-error">{error}<button className="text-button" onClick={() => { setError(''); api.get('/dashboard/stats').then(({ data: response }) => setData(response)).catch((reason) => setError(getErrorMessage(reason))); }}>Try again</button></div></div>;
  if (!data) return <Loading />;

  const stats = data.stats;
  const cards = [
    { label: 'Total applications', value: stats.total, detail: 'Across all your opportunities', icon: BriefcaseBusiness, tone: 'blue' },
    { label: 'In progress', value: stats.applied + stats.assessment, detail: `${stats.applied} applied · ${stats.assessment} assessment`, icon: Clock3, tone: 'violet' },
    { label: 'Interviews', value: stats.interviews, detail: 'Conversations in the making', icon: CalendarDays, tone: 'amber' },
    { label: 'Offers received', value: stats.offers, detail: `${stats.rejected} rejected applications`, icon: CircleCheck, tone: 'green' }
  ];
  const pieData = Object.entries(data.statuses).filter(([, value]) => value > 0).map(([name, value]) => ({ name, value }));

  return <div className="page-wrap">
    <section className="welcome-row"><div className="page-heading"><span className="eyebrow">YOUR CAREER OVERVIEW</span><h1>Good to have you back, {user?.name?.split(' ')[0]}.</h1><p>Here’s what’s happening with your career journey.</p></div><Link className="button button-primary" to="/applications?new=1"><Plus size={17} /> Add application</Link></section>
    <section className="stats-grid">{cards.map(({ label, value, detail, icon: Icon, tone }) => <article className="stat-card card" key={label}><div className="stat-card-top"><span className={`stat-icon icon-${tone}`}><Icon size={19} /></span><span className="stat-trend"><TrendingUp size={13} /> YOUR TOTAL</span></div><div className="stat-value">{value}</div><h3>{label}</h3><p>{detail}</p></article>)}</section>
    <section className="insight-strip"><div className="insight-icon"><Target size={19} /></div><div><strong>{stats.successRate}% offer rate</strong><span> based on your tracked applications</span></div><div className="insight-divider" /><div className="insight-copy">Every application is progress. Keep your momentum going.</div><Link to="/applications" className="icon-link" aria-label="View all applications"><ArrowRight size={18} /></Link></section>
    <section className="charts-grid">
      <article className="card chart-card"><div className="section-head"><div><h2>Application activity</h2><p>Your applications over the last 6 months</p></div><span className="chart-period"><CalendarDays size={14} /> 6 months</span></div><div className="activity-chart"><ResponsiveContainer width="100%" height="100%"><BarChart data={data.activity} margin={{ top: 10, right: 8, left: -20, bottom: 0 }}><CartesianGrid stroke="#eef1f7" vertical={false} /><XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: '#8b98ad', fontSize: 12 }} dy={10} /><YAxis allowDecimals={false} axisLine={false} tickLine={false} tick={{ fill: '#9aa5b7', fontSize: 11 }} /><Tooltip cursor={{ fill: '#f4f6fd' }} contentStyle={{ border: '1px solid #e9edf4', borderRadius: 12, boxShadow: '0 6px 20px #1c315014' }} /><Bar dataKey="applications" fill="#586de7" radius={[6, 6, 0, 0]} maxBarSize={38} /></BarChart></ResponsiveContainer></div></article>
      <article className="card chart-card status-chart-card"><div className="section-head"><div><h2>Application status</h2><p>Where things stand today</p></div></div>{pieData.length ? <div className="status-chart-body"><div className="pie-wrap"><ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={pieData} dataKey="value" nameKey="name" innerRadius={58} outerRadius={80} paddingAngle={4} stroke="none">{pieData.map((item) => <Cell key={item.name} fill={palette[item.name]} />)}</Pie><Tooltip contentStyle={{ border: '1px solid #e9edf4', borderRadius: 12 }} /></PieChart></ResponsiveContainer><div className="pie-center"><strong>{stats.total}</strong><span>total</span></div></div><div className="legend-list">{Object.entries(data.statuses).map(([label, count]) => <div className="legend-row" key={label}><span className="legend-label"><i style={{ background: palette[label] }} />{label}</span><strong>{count}</strong></div>)}</div></div> : <EmptyState icon={Target} title="Your story starts here" description="Add an application to see your progress take shape." />}</article>
    </section>
    <section className="dashboard-bottom">
      <article className="card list-card"><div className="section-head"><div><h2>Recent applications</h2><p>Your latest career moves</p></div><Link to="/applications" className="section-link">View all <ArrowRight size={15} /></Link></div>{data.recentApplications.length ? <div className="recent-list">{data.recentApplications.map((item) => <div className="recent-row" key={item._id}><span className="company-avatar">{item.companyName?.slice(0, 1).toUpperCase()}</span><div className="recent-company"><strong>{item.companyName}</strong><span>{item.jobTitle}</span></div><span className="recent-date">{formatDate(item.applicationDate, { month: 'short', day: 'numeric' })}</span><StatusBadge status={item.status} /></div>)}</div> : <EmptyState icon={BriefcaseBusiness} title="No applications yet" description="Add your first opportunity and keep your search organized." action={<Link className="button button-soft" to="/applications?new=1"><Plus size={15} /> Add your first</Link>} />}</article>
      <article className="card list-card interviews-card"><div className="section-head"><div><h2>Upcoming interviews</h2><p>Be ready for what’s next</p></div><span className="mini-calendar"><CalendarDays size={16} /></span></div>{data.upcomingInterviews.length ? <div className="interview-list">{data.upcomingInterviews.map((item) => <div className="interview-row" key={item._id}><div className="interview-date"><strong>{new Date(item.interviewDate).getDate()}</strong><span>{new Date(item.interviewDate).toLocaleString('en', { month: 'short' })}</span></div><div><strong>{item.jobTitle}</strong><p>{item.companyName}</p><small><Clock3 size={12} /> {formatDate(item.interviewDate, { hour: 'numeric', minute: '2-digit' })}</small></div><Link to="/interview-prep" className="interview-prepare">Prepare <ArrowUpRight size={14} /></Link></div>)}</div> : <EmptyState icon={CalendarDays} title="Nothing on the calendar" description="Add interview dates to applications and they’ll show up here." action={<Link to="/applications" className="text-button">Update applications <ArrowRight size={14} /></Link>} />}</article>
    </section>
    <Link to="/analyzer" className="ai-banner"><span className="ai-banner-icon"><Sparkles size={21} /></span><span className="ai-banner-text"><strong>Found a role that feels right?</strong><small>See how your skills line up with the job description.</small></span><span className="ai-banner-action">Analyze a role <ArrowRight size={16} /></span><span className="ai-banner-orb" /></Link>
  </div>;
}
