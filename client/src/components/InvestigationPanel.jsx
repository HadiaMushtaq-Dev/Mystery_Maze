import { Archive, ArrowRight, Check, FileSearch, Link2, Search, Sparkles, UserRound, X } from 'lucide-react';
import { useMemo, useState } from 'react';

function clueKey(clue) { return clue.key || clue.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); }

export function EvidencePhoto({ image, label, className = '' }) {
  return <div className={`evidence-photo ${className}${image ? '' : ' is-empty'}`} role="img" aria-label={image ? `${label} evidence photo` : `${label} image not yet available`}>
    {image && <img src={image} alt="" loading="lazy" />}
  </div>;
}

export default function InvestigationPanel({ item, progress, onClose, onConnect, onQuestion, onSubmitTheory, feedback }) {
  const [selectedEvidence, setSelectedEvidence] = useState([]);
  const [responsible, setResponsible] = useState('');
  const [motive, setMotive] = useState('');
  const [happened, setHappened] = useState('');
  const [connectionFeedback, setConnectionFeedback] = useState('');
  const [view, setView] = useState('board');
  const collected = new Set((progress.collectedClues || []).map(String));
  const connected = new Set((progress.evidenceConnections || []).map(String));
  const availableClues = item.clues.filter((clue) => collected.has(clueKey(clue)));
  const requiredEvidenceCollected = (item.solution?.evidenceNames || []).every((name) => availableClues.some((clue) => clue.name === name));
  const motives = useMemo(() => item.solution?.motiveOptions || [item.solution?.motive].filter(Boolean), [item]);
  const events = useMemo(() => item.solution?.happenedOptions || [item.solution?.happened].filter(Boolean), [item]);

  const toggleEvidence = (key) => {
    setConnectionFeedback('');
    setSelectedEvidence((current) => current.includes(key) ? current.filter((value) => value !== key) : [...current, key].slice(-2));
  };

  const connectSelected = () => {
    if (selectedEvidence.length !== 2) return;
    const match = item.evidenceConnections?.find((connection) =>
      connection.clueIds.length === 2 &&
      connection.clueIds.every((key) => selectedEvidence.includes(key)) &&
      selectedEvidence.every((key) => connection.clueIds.includes(key))
    );
    if (match) {
      onConnect(match, selectedEvidence);
      setConnectionFeedback('Connection confirmed. These details belong together.');
    } else {
      setConnectionFeedback('These details do not support the same part of the story.');
    }
    setSelectedEvidence([]);
  };

  return <div className="modal-backdrop investigation-backdrop">
    <section className="investigation-panel" role="dialog" aria-modal="true" aria-label="Detective workspace">
      <button className="modal-close" onClick={onClose} aria-label="Close detective workspace"><X size={18} /></button>
      <div className="eyebrow"><FileSearch size={14} /> Detective workspace</div>
      <div className="investigation-tabs">
        <button className={view === 'board' ? 'active' : ''} onClick={() => setView('board')}><Archive size={15} /> Evidence board</button>
        <button className={view === 'suspects' ? 'active' : ''} onClick={() => setView('suspects')}><UserRound size={15} /> Suspects</button>
        <button className={view === 'theory' ? 'active' : ''} onClick={() => setView('theory')}><Sparkles size={15} /> Final theory</button>
      </div>

      {view === 'board' && <>
        <div className="board-heading"><div><h2>Collected evidence</h2><p className="puzzle-prompt">Select two evidence cards to test a connection.</p></div><span className="evidence-count">{availableClues.length} / {item.clues.length}</span></div>
        <div className="board-evidence">{availableClues.map((clue, index) => {
          const key = clueKey(clue);
          const selected = selectedEvidence.includes(key);
          return <button key={key} type="button" className={selected ? 'board-clue selected' : 'board-clue'} onClick={() => toggleEvidence(key)}>
            <div className="board-clue-top"><span className="evidence-label">EVIDENCE {String(index + 1).padStart(2, '0')}</span>{selected && <span className="selected-check"><Check size={12} /> Selected</span>}</div>
            <strong>{clue.name}</strong><p>{clue.description}</p><small>{clue.location}</small>
          </button>;
        })}</div>
        <button className="gold-button full evidence-connect-button" disabled={selectedEvidence.length !== 2} onClick={connectSelected}><Link2 size={16} /> Connect selected evidence</button>
        {connectionFeedback && <div className={connectionFeedback.startsWith('Connection') ? 'feedback success' : 'feedback error'}>{connectionFeedback}</div>}
        <div className="connection-list">{item.evidenceConnections?.filter((connection) => connected.has(connection.clueIds.join('|'))).map((connection) =>
          <div className="connection-note" key={connection.clueIds.join('|')}><Check size={15} />{connection.explanation}</div>
        )}</div>
        {!availableClues.length && <div className="empty-board"><Search size={19} /><div><strong>No evidence collected yet</strong><small>Examine objects in the room to reveal evidence.</small></div></div>}
      </>}

      {view === 'suspects' && <>
        <div className="suspect-question"><span>Interview room</span><h2>{item.finalQuestion}</h2></div>
        <p className="puzzle-prompt">Compare each statement with the evidence you collected.</p>
        <div className="suspect-list">{item.suspects?.map((person) => {
          return <article className="suspect-card" key={person._id}>
            <div className="suspect-heading"><div className="suspect-avatar">{person.name.slice(0, 1)}</div><div><strong>{person.name}</strong><small>{person.role}</small></div></div>
            <p>{person.background}</p><blockquote>“{person.statement}”</blockquote>
          </article>;
        })}</div>
      </>}

      {view === 'theory' && <>
        <h2>Submit your case theory.</h2>
        <p className="puzzle-prompt">{item.finalQuestion} Each wrong report adds 5 points to the final penalty.</p>
        <div className="theory-form">
          <label>Who is responsible?<select value={responsible} onChange={(event) => setResponsible(event.target.value)}><option value="">Choose a person</option>{item.suspects?.map((person) => <option key={person.name} value={person.name}>{person.name}</option>)}</select></label>
          <label>What was the motive?<select value={motive} onChange={(event) => setMotive(event.target.value)}><option value="">Choose a motive</option>{motives.map((option) => <option key={option} value={option}>{option}</option>)}</select></label>
          <label>What actually happened?<select value={happened} onChange={(event) => setHappened(event.target.value)}><option value="">Choose what happened</option>{events.map((option) => <option key={option} value={option}>{option}</option>)}</select></label>
          <button className="gold-button full" disabled={!requiredEvidenceCollected || !responsible || !motive || !happened} onClick={() => onSubmitTheory({ responsible, motive, happened })}>Submit final report <ArrowRight size={16} /></button>
        </div>
        {feedback && <div className="feedback error">{feedback}</div>}
      </>}
    </section>
  </div>;
}
