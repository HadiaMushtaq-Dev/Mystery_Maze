import { useEffect, useState } from 'react';
import { Link, Navigate, Route, Routes, useLocation, useNavigate, useParams } from 'react-router-dom';
import { Archive, ArrowRight, Award, BookOpen, CheckCircle2, ChevronRight, CircleUserRound, Compass, FileSearch, FileText, Home, LogOut, Menu, Search, ShieldCheck, Sparkles, Target, Trophy, X } from 'lucide-react';
import { AuthProvider, useAuth } from './context/AuthContext.jsx';
import { api } from './services/api.js';
import CaseCard from './components/CaseCard.jsx';
import AudioControls from './components/AudioControls.jsx';
import CaseBriefing from './components/CaseBriefing.jsx';
import InvestigationPanel, { EvidencePhoto } from './components/InvestigationPanel.jsx';
import { caseImages, evidenceImage } from './caseImages.js';

function Shell({ children }) {
  const { user, logout } = useAuth(); const location = useLocation(); const [open, setOpen] = useState(false);
  if (!user) return <>{children}</>;
  const links = [['/dashboard', Home, 'Dashboard'], ['/cases', Compass, 'Case files'], ['/leaderboard', Trophy, 'Leaderboard'], ['/profile', CircleUserRound, 'Detective profile']];
  return <div className="app-shell"><aside className={open ? 'sidebar open' : 'sidebar'}><Link className="brand" to="/" onClick={() => setOpen(false)}><span className="brand-mark">M</span><span>Mystery <em>Maze</em></span><button className="mobile-close" onClick={(event) => { event.preventDefault(); setOpen(false); }}><X size={18} /></button></Link><div className="sidebar-label">Command center</div><nav>{links.map(([href, Icon, label]) => <Link className={location.pathname === href ? 'active' : ''} to={href} key={href} onClick={() => setOpen(false)}><Icon size={17} />{label}</Link>)}{user.role === 'admin' && <Link className={location.pathname === '/admin' ? 'active' : ''} to="/admin" onClick={() => setOpen(false)}><ShieldCheck size={17} />Admin room</Link>}</nav><div className="sidebar-bottom"><AudioControls /><button className="logout-button" onClick={logout}><LogOut size={16} />Sign out</button></div></aside><main className="main-content"><header className="topbar"><button className="menu-button" onClick={() => setOpen(true)}><Menu size={20} /></button><div className="breadcrumb"><span>THE DETECTIVE FILES</span><ChevronRight size={14} />{location.pathname.startsWith('/game/') ? 'Investigation' : (location.pathname.replace('/', '') || 'dashboard')}</div><div className="top-actions"><div className="user-chip"><span>{user.username.slice(0, 1).toUpperCase()}</span><strong>{user.username}</strong></div></div></header>{children}</main></div>;
}

function Landing() {
  return <div className="landing">
    <div className="landing-nav">
      <Link className="brand" to="/"><span className="brand-mark">M</span><span>Mystery <em>Maze</em></span></Link>
      <div><AudioControls /><Link className="nav-link" to="/login">Sign in</Link><Link className="gold-button small" to="/register">Begin investigation <ArrowRight size={15} /></Link></div>
    </div>
    <div className="landing-hero">
      <div className="hero-copy">
        <div className="eyebrow"><span className="eyebrow-line" /> A CINEMATIC INVESTIGATION</div>
        <h1>Every mystery has<br /><i>a hidden truth.</i></h1>
        <p>Enter the abandoned archives of a city built on secrets. Follow the evidence, unlock the rooms and become the detective who connects it all.</p>
        <div className="hero-actions"><Link className="gold-button" to="/register">Start investigation <ArrowRight size={16} /></Link><a className="outline-button" href="#how">How to play</a></div>
        <div className="hero-note"><Sparkles size={15} /> Five cases. One hidden network. Your call.</div>
      </div>
      <div className="hero-visual">
        <div className="orbit orbit-one" />
        <div className="orbit orbit-two" />
        <div className="lantern"><div className="lantern-light" /><div className="lantern-top" /><div className="lantern-body" /><div className="lantern-base" /></div>
        <div className="visual-card card-one"><span>CASE 01</span><strong>THE ABANDONED STUDY</strong><small>Evidence found · 03</small></div>
        <div className="visual-card card-two"><span>FIELD NOTE</span><strong>Truth leaves a trail.</strong></div>
      </div>
    </div>
    <section id="how" className="landing-section">
      <div><div className="eyebrow">YOUR FIELD GUIDE</div><h2>Read the room.<br /><i>Question everything.</i></h2></div>
      <div className="feature-grid">
        <div><span>01</span><h3>Explore</h3><p>Search atmospheric rooms and interact with every object that may hold a clue.</p></div>
        <div><span>02</span><h3>Connect</h3><p>Use your evidence board to link the details that other investigators missed.</p></div>
        <div><span>03</span><h3>Conclude</h3><p>Build a theory from the evidence, question witnesses and submit your final report.</p></div>
      </div>
    </section>
    <footer className="landing-footer"><span>© 2026 Mystery Maze</span><span>THE TRUTH IS IN THE DETAILS</span></footer>
  </div>;
}

function AuthPage({ mode }) {
  const { user, authenticate } = useAuth(); const navigate = useNavigate(); const [form, setForm] = useState({ username: '', email: '', password: '', confirmPassword: '' }); const [error, setError] = useState(''); const [busy, setBusy] = useState(false);
  if (user) return <Navigate to="/dashboard" replace />;
  async function submit(event) { event.preventDefault(); setError(''); setBusy(true); try { const data = mode === 'login' ? await api.login(form) : await api.register(form); authenticate(data); navigate('/dashboard'); } catch (e) { setError(e.message); } finally { setBusy(false); } }
  return <div className="auth-page"><Link className="brand auth-brand" to="/"><span className="brand-mark">M</span><span>Mystery <em>Maze</em></span></Link><div className="auth-card"><div className="eyebrow"><span className="eyebrow-line" /> {mode === 'login' ? 'WELCOME BACK, DETECTIVE' : 'OPEN A CASE FILE'}</div><h1>{mode === 'login' ? 'Return to the trail.' : 'Your investigation begins.'}</h1><p>{mode === 'login' ? 'Sign in to continue where you left the evidence.' : 'Create your detective identity and enter the archive.'}</p><form onSubmit={submit} autoComplete={mode === 'login' ? 'on' : 'off'}>{mode === 'register' && <label>Detective name<input name="username" value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} autoComplete="username" required /></label>}<label>Email address<input name="email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} autoComplete={mode === 'login' ? 'username' : 'email'} required /></label><label>Password<input name="password" type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} autoComplete={mode === 'login' ? 'current-password' : 'new-password'} required minLength={mode === 'login' ? undefined : 6} /></label>{mode === 'register' && <label>Confirm password<input name="confirmPassword" type="password" value={form.confirmPassword} onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })} autoComplete="new-password" required /></label>}{error && <div className="form-error" role="alert">{error}</div>}<button className="gold-button full" disabled={busy}>{busy ? 'Checking credentials…' : mode === 'login' ? 'Enter the archive' : 'Create detective file'} <ArrowRight size={16} /></button></form><div className="auth-switch">{mode === 'login' ? <>New to the archive? <Link to="/register">Create a file</Link></> : <>Already have a file? <Link to="/login">Sign in</Link></>}</div></div></div>;
}

function Protected({ children }) { const { user, loading } = useAuth(); if (loading) return <div className="loading-screen">Opening the archive…</div>; return user ? children : <Navigate to="/login" replace />; }

function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [cases, setCases] = useState([]);
  const [progress, setProgress] = useState([]);
  const currentDate = new Intl.DateTimeFormat('en-GB', {
    weekday: 'long',
    day: '2-digit',
    month: 'long',
    year: 'numeric'
  }).format(new Date()).toUpperCase();

  useEffect(() => {
    Promise.all([api.cases(), api.progress()]).then(([caseItems, playerProgress]) => {
      setCases(caseItems);
      setProgress(playerProgress);
    });
  }, []);

  const completed = progress.filter((entry) => entry.completed);
  const current = cases.find((item) => !completed.some((entry) =>
    String(entry.caseId?._id || entry.caseId) === String(item._id)
  )) || cases[0];

  return <Page>
    <div className="page-heading">
      <div>
        <div className="eyebrow">{currentDate}</div>
        <h1>Good evening, <i>{user.username}.</i></h1>
        <p>The archive is quiet. Your next lead is waiting.</p>
      </div>
      <Link className="gold-button" to={current ? `/game/${current._id}` : '/cases'}>
        Continue investigation <ArrowRight size={16} />
      </Link>
    </div>
    <div className="stats-row">
      <Stat icon={Target} label="Investigation points" value={user.totalPoints} />
      <Stat icon={FileText} label="Cases closed" value={completed.length} />
      <Stat icon={Search} label="Clues discovered" value={user.cluesDiscovered || 0} />
      <Stat icon={Award} label="Achievements" value={user.achievements?.length || 0} />
    </div>
    <section className="section-block">
      <div className="section-title">
        <div><div className="eyebrow">YOUR CASEBOARD</div><h2>Active investigations</h2></div>
        <Link to="/cases" className="text-button">View all <ArrowRight size={15} /></Link>
      </div>
      <div className="case-grid">{cases.slice(0, 3).map((item) =>
        <CaseCard
          key={item._id}
          item={item}
          completed={completed.some((entry) => String(entry.caseId?._id || entry.caseId) === String(item._id))}
          locked={item.levelNumber > completed.length + 1}
          onOpen={() => item.levelNumber <= completed.length + 1 && navigate(`/game/${item._id}`)}
        />
      )}</div>
    </section>
  </Page>;
}
function Stat({ icon: Icon, label, value }) { return <div className="stat-card"><Icon size={18} /><span>{label}</span><strong>{value}</strong></div> }
function Page({ children }) { return <div className="page-wrap">{children}</div> }

function CasesPage() { const [cases, setCases] = useState([]); const [progress, setProgress] = useState([]); const navigate = useNavigate(); useEffect(() => { Promise.all([api.cases(), api.progress()]).then(([a, b]) => { setCases(a); setProgress(b); }); }, []); const completed = progress.filter((p) => p.completed); return <Page><div className="page-heading compact"><div><div className="eyebrow">THE CITY ARCHIVE</div><h1>Case <i>files.</i></h1><p>Each truth unlocks the next door. Choose your lead carefully.</p></div></div><div className="case-sections"><section><div className="section-title"><h2>Available investigations</h2><span className="count-pill">{Math.min(cases.length, completed.length + 1)} / {cases.length}</span></div><div className="case-grid">{cases.map((item) => { const done = completed.some((p) => String(p.caseId?._id || p.caseId) === String(item._id)); const locked = item.levelNumber > completed.length + 1; return <CaseCard key={item._id} item={item} completed={done} locked={locked} onOpen={() => navigate(`/game/${item._id}`)} />; })}</div></section></div></Page> }

function GamePage() {
  const { id } = useParams();
  const [item, setItem] = useState(null);
  const [progress, setProgress] = useState(null);
  const [allCases, setAllCases] = useState([]);
  const [allLevelsCompleted, setAllLevelsCompleted] = useState(false);
  const [activeObject, setActiveObject] = useState(null);
  const [workspaceOpen, setWorkspaceOpen] = useState(false);
  const [showBriefing, setShowBriefing] = useState(true);
  const [evidenceRevealed, setEvidenceRevealed] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [explanation, setExplanation] = useState('');
  const [supportingEvidence, setSupportingEvidence] = useState([]);
  const [showSolvedPopup, setShowSolvedPopup] = useState(false);
  const [notice, setNotice] = useState('');
  useEffect(() => {
    setEvidenceRevealed(false);
    Promise.all([api.cases(), api.caseProgress(id), api.progress()]).then(([all, saved, savedProgress]) => {
      const current = all.find((entry) => entry._id === id);
      const completedIds = new Set(savedProgress.filter((entry) => entry.completed).map((entry) => String(entry.caseId?._id || entry.caseId)));
      setItem(current);
      setProgress(saved);
      setAllCases(all);
      setAllLevelsCompleted(all.length > 0 && all.every((entry) => completedIds.has(String(entry._id))));
      if (saved.completed && current?.solution) {
        setExplanation(current.solution.explanation || '');
        setSupportingEvidence((current.solution.evidenceNames || []).map((name) => current.clues.find((clue) => clue.name === name)).filter(Boolean));
      }
    });
  }, [id]);
  if (!item || !progress) return <div className="loading-screen">Reconstructing the case…</div>;
  if (showBriefing) return <Page><CaseBriefing item={item} revisit={Boolean(progress.examinedObjects?.length || progress.collectedClues?.length)} onStart={() => setShowBriefing(false)} /></Page>;
  const clueKey = (clue) => clue.key || clue.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const clueIds = (progress.collectedClues || []).map(String);
  const examinedIds = (progress.examinedObjects || []).map(String);
  const connectedIds = (progress.evidenceConnections || []).map(String);
  const allEvidence = clueIds.length >= item.clues.length;
  const objectClue = (object, index) => item.clues.find((clue) => clueKey(clue) === object.clueId) || item.clues[index % item.clues.length];
  const notify = (message) => { setNotice(message); window.setTimeout(() => setNotice(''), 2600); };
  const inspectObject = (object, index) => {
    const clue = objectClue(object, index);
    setActiveObject({ ...object, clue });
    if (!examinedIds.includes(object._id)) {
      const next = [...examinedIds, object._id];
      setProgress({ ...progress, examinedObjects: next });
      api.saveProgress(id, { examinedObjects: next });
    }
  };
  const collect = async (clue) => {
    const key = clueKey(clue);
    if (clueIds.includes(key)) return;
    const next = [...clueIds, key];
    setProgress({ ...progress, collectedClues: next });
    await api.saveProgress(id, { collectedClues: next });
    notify(`${clue.name} added to your evidence.`);
  };
  const question = async (person) => {
    const next = [...new Set([...(progress.questionedSuspects || []), person._id])];
    setProgress({ ...progress, questionedSuspects: next });
    await api.saveProgress(id, { questionedSuspects: next });
    notify(`${person.name}'s statement marked for review.`);
  };
  const connect = async (match, selected) => {
    const connectionKey = match.clueIds.join('|');
    if (connectedIds.includes(connectionKey)) return;
    const next = [...connectedIds, connectionKey];
    setProgress({ ...progress, evidenceConnections: next });
    await api.saveProgress(id, { evidenceConnections: next });
    notify('Connection confirmed. The story is becoming clearer.');
  };
  const submitTheory = async (theory) => {
    setFeedback('');
    try {
      const result = await api.complete(id, theory);
      setProgress({ ...progress, completed: true, finalTheory: theory, score: result.progress.score });
      setExplanation(result.explanation);
      setSupportingEvidence(result.supportingEvidence || []);
      setWorkspaceOpen(false);
      const updatedProgress = await api.progress();
      const completedIds = new Set(updatedProgress.filter((entry) => entry.completed).map((entry) => String(entry.caseId?._id || entry.caseId)));
      const completedAllCases = allCases.length > 0 && allCases.every((entry) => completedIds.has(String(entry._id)));
      setAllLevelsCompleted(completedAllCases);
      setShowSolvedPopup(true);
      notify(completedAllCases ? 'All investigations are complete.' : 'Case closed. The next file is ready.');
    } catch (error) {
      setFeedback([error.message, ...(error.feedback || [])].join(' '));
    }
  };
  const percent = progress.completed ? 100 : Math.round(((clueIds.length / Math.max(item.clues.length, 1)) * 70) + ((connectedIds.length / Math.max(item.evidenceConnections?.length || 1, 1)) * 30));
  const images = caseImages(item.levelNumber);
  const activeEvidenceImage = activeObject ? evidenceImage(item.levelNumber, clueKey(activeObject.clue)) : '';
  return <Page>
    <div className="game-header"><div><Link to="/cases" className="back-link">← Back to case files</Link><div className="eyebrow">CASE {String(item.levelNumber).padStart(2, '0')}</div><h1>{item.title}</h1></div></div>
    <div className="story-banner"><BookOpen size={22} /><div><strong>Key question</strong><p>{item.finalQuestion || 'Examine the evidence and determine who was responsible.'}</p></div></div>
    <div className="game-layout"><section className={`room-scene ${item.environment}${evidenceRevealed ? ' evidence-revealed' : ''}`} style={images.evidence ? { '--case-evidence-image': `url("${images.evidence}")` } : undefined}>
      {!evidenceRevealed ? <button className="scene-seal" type="button" aria-label="Unseal the scene and reveal evidence" onClick={() => setEvidenceRevealed(true)}>
        <span className="scene-seal-label"><small>RESTRICTED INVESTIGATION AREA</small><strong>SCENE SEALED · CLICK TO REVEAL</strong></span>
      </button> : <>
        <div className="scene-label"><span>SCENE RECONSTRUCTION</span><small>Highlighted objects contain something worth examining</small></div>
        {item.roomObjects.map((object, index) => <button key={object._id} className={`hotspot hotspot-${index + 1} ${examinedIds.includes(object._id) ? 'examined' : ''}`} onClick={() => inspectObject(object, index)}><span className="hotspot-icon">{['◈', '◌', '▣', '◇', '✦', '◆', '●'][index]}</span><strong>{object.name}</strong><small>{examinedIds.includes(object._id) ? 'Revisit examination' : 'Examine object'}</small></button>)}
      </>}</section>
      <aside className={progress.completed ? `game-sidebar completed${allLevelsCompleted ? '' : ' has-next-case'}` : 'game-sidebar'}><div className="panel-header"><div><div className="eyebrow">INVESTIGATION PROGRESS</div><strong>{progress.completed ? 'Case closed' : `${clueIds.length} of ${item.clues.length} evidence found`}</strong></div><span>{Math.min(100, percent)}%</span></div>
        <div className="guide-card"><div className="panel-header"><strong>Investigation guide</strong><span className="evidence-counter">{clueIds.length}/{item.clues.length}<small> evidence found</small></span></div><p>{progress.completed ? 'All evidence has been found. Review the evidence board and your final theory.' : clueIds.length === 0 ? 'Examine the highlighted objects in the room.' : clueIds.length < item.clues.length ? 'Keep exploring until the important evidence is collected.' : 'Review the evidence board and compare suspect statements.'}</p><small><CheckCircle2 size={13} /> {progress.completed ? 'Evidence collection complete' : `${connectedIds.length}/${item.evidenceConnections?.length || 0} evidence links confirmed`}</small></div>
        <div className="suspect-reminders"><div className="panel-header"><strong>Suspect reminders</strong><span>{item.suspects?.length || 0} PEOPLE</span></div><div className="suspect-reminder-list">{item.suspects?.map((person) => <div key={person._id || person.name}><span className="suspect-reminder-avatar">{person.name.slice(0, 1)}</span><div><strong>{person.name}</strong><small>{person.memorableIdentity || person.role}</small></div></div>)}</div></div>
        <button className="gold-button full" onClick={() => setWorkspaceOpen(true)}><FileSearch size={16} /> Open detective workspace</button>
        {!allEvidence && <div className="objective-note"><Search size={15} /> Essential evidence is still waiting in the room.</div>}
        {progress.completed && <div className="complete-summary"><Trophy size={17} /><span>Investigation complete · {progress.score} points</span></div>}
        {progress.completed && !allLevelsCompleted && <Link className="case-next-button" to="/cases"><span>Find next case</span><ArrowRight size={16} /></Link>}
      </aside>
    </div>
    {explanation && <section className="case-solved-banner"><div className="case-solved-heading"><Trophy size={24} /><div><div className="eyebrow">CASE SOLVED</div><h2>The truth is on record.</h2></div></div><p>{explanation}</p><div className="solved-clues"><strong>Evidence that supported your report</strong><div>{supportingEvidence.map((clue) => <span key={clue.name}>✓ {clue.name}</span>)}</div></div></section>}
    {showSolvedPopup && explanation && <div className="modal-backdrop solved-popup-backdrop"><section className="solved-popup" role="dialog" aria-modal="true" aria-labelledby="solved-popup-title"><div className="solved-popup-icon"><Trophy size={30} /></div><div className="eyebrow">CASE SOLVED</div><h2 id="solved-popup-title">Excellent detective work.</h2><p>{explanation}</p><div className="solved-popup-clues"><strong>Evidence confirmed</strong><span>{supportingEvidence.map((clue) => clue.name).join(' · ')}</span></div><button className="gold-button full" onClick={() => setShowSolvedPopup(false)}>Continue investigation <ArrowRight size={16} /></button></section></div>}
    {activeObject && <div className="modal-backdrop"><section className="examination-modal"><button className="modal-close" onClick={() => setActiveObject(null)}><X size={18} /></button><div className="examination-content"><EvidencePhoto image={activeEvidenceImage} label={activeObject.clue.name} className="examination-photo" /><div className="examination-details"><div className="eyebrow"><FileSearch size={14} /> Object examination</div><h2>{activeObject.name}</h2><p>{activeObject.description}</p><small className="examination-location">Discovered in {activeObject.location}</small><div className="discovery-card"><Sparkles size={18} /><div><strong>{clueIds.includes(clueKey(activeObject.clue)) ? 'Evidence already collected' : 'Something catches your eye'}</strong><p>{activeObject.clue.description}</p></div></div><button className="gold-button full" onClick={() => { collect(activeObject.clue); setActiveObject(null); }}>{clueIds.includes(clueKey(activeObject.clue)) ? 'Return to scene' : 'Add to evidence'}</button></div></div></section></div>}
    {workspaceOpen && <InvestigationPanel item={item} progress={progress} onClose={() => setWorkspaceOpen(false)} onCollect={collect} onConnect={connect} onQuestion={question} onSubmitTheory={submitTheory} feedback={feedback} explanation={explanation} supportingEvidence={supportingEvidence} />}
    {notice && <div className="toast"><Sparkles size={16} /> {notice}</div>}
  </Page>;
}

function Leaderboard() { const [rows, setRows] = useState([]); useEffect(() => { api.leaderboard().then(setRows); }, []); return <Page><div className="page-heading compact"><div><div className="eyebrow">THE RANKING ROOM</div><h1>Global <i>leaderboard.</i></h1><p>The sharpest minds in the archive, ranked by points earned.</p></div></div><div className="leaderboard-card"><div className="table-head"><span>Rank</span><span>Detective</span><span>Cases closed</span><span>Points</span></div>{rows.map((row) => <div className="table-row" key={row.username}><strong className={row.rank <= 3 ? 'top-rank' : ''}>#{String(row.rank).padStart(2, '0')}</strong><span className="leader-name"><span>{row.username.slice(0, 1).toUpperCase()}</span>{row.username}</span><span>{row.completedCases}</span><strong>{row.totalPoints.toLocaleString()}</strong></div>)}{!rows.length && <div className="empty-state">No completed investigations yet. Be the first to leave a mark.</div>}</div></Page> }

function Profile() { const { user } = useAuth(); const [achievements, setAchievements] = useState([]); useEffect(() => { api.achievements().then(setAchievements); }, []); return <Page><div className="page-heading compact"><div><div className="eyebrow">PERSONAL FILE</div><h1>Detective <i>profile.</i></h1><p>Your record inside the Mystery Maze archive.</p></div></div><div className="profile-grid"><section className="profile-card"><div className="profile-avatar">{user.username.slice(0, 1).toUpperCase()}</div><h2>{user.username}</h2><span className="rank-label">FIELD DETECTIVE · LEVEL {Math.max(1, Math.floor((user.totalPoints || 0) / 250) + 1)}</span><div className="profile-rule" /><div className="profile-stat"><span>Total investigation points</span><strong>{user.totalPoints}</strong></div><div className="profile-stat"><span>Clues discovered</span><strong>{user.cluesDiscovered || 0}</strong></div><div className="profile-stat"><span>Cases investigated</span><strong>{user.completedCases?.length || 0}</strong></div></section><section><div className="section-title"><div><div className="eyebrow">MILESTONES</div><h2>Achievements</h2></div></div><div className="achievement-grid">{achievements.map((achievement) => <div className="achievement-card" key={achievement._id}><div className="achievement-icon"><Award size={20} /></div><div><strong>{achievement.title}</strong><p>{achievement.description}</p></div><span>+{achievement.points}</span></div>)}</div></section></div></Page> }

function Admin() { const { user } = useAuth(); const [cases, setCases] = useState([]); useEffect(() => { if (user?.role === 'admin') api.cases().then(setCases); }, [user]); if (user?.role !== 'admin') return <Navigate to="/dashboard" replace />; return <Page><div className="page-heading compact"><div><div className="eyebrow">RESTRICTED ACCESS</div><h1>Admin <i>room.</i></h1><p>Manage the investigation archive and inspect seeded content.</p></div></div><div className="admin-grid"><div className="admin-stat"><Archive size={20} /><strong>{cases.length}</strong><span>Cases in archive</span></div><div className="admin-stat"><FileText size={20} /><strong>{cases.reduce((sum, item) => sum + item.suspects.length, 0)}</strong><span>Suspect statements</span></div><div className="admin-stat"><Target size={20} /><strong>{cases.reduce((sum, item) => sum + item.clues.length, 0)}</strong><span>Clues catalogued</span></div></div><div className="admin-list">{cases.map((item) => <div key={item._id}><span>0{item.levelNumber}</span><strong>{item.title}</strong><small>{item.suspects.length} suspects · {item.clues.length} clues · {item.rewardPoints} pts</small><span className="status-dot">Active</span></div>)}</div></Page> }

function AppRoutes() { return <Shell><Routes><Route path="/" element={<Landing />} /><Route path="/login" element={<AuthPage mode="login" />} /><Route path="/register" element={<AuthPage mode="register" />} /><Route path="/dashboard" element={<Protected><Dashboard /></Protected>} /><Route path="/cases" element={<Protected><CasesPage /></Protected>} /><Route path="/game/:id" element={<Protected><GamePage /></Protected>} /><Route path="/leaderboard" element={<Protected><Leaderboard /></Protected>} /><Route path="/profile" element={<Protected><Profile /></Protected>} /><Route path="/admin" element={<Protected><Admin /></Protected>} /><Route path="*" element={<Navigate to="/" replace />} /></Routes></Shell>; }
export default function App() { return <AuthProvider><AppRoutes /></AuthProvider>; }
