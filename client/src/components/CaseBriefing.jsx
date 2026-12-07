import { ArrowRight, BookOpen, CheckCircle2, MapPin, UserRound, X } from 'lucide-react';
import { caseImages } from '../caseImages.js';

export default function CaseBriefing({ item, onStart, revisit = false }) {
  const people = item.suspects || [];
  const images = caseImages(item.levelNumber);
  return <div className="briefing-backdrop"><section className="case-briefing">
    {revisit && <button className="modal-close" onClick={onStart}><X size={18} /></button>}
    <div className="briefing-hero"><div className={`briefing-art ${item.environment}`} style={images.main ? { '--case-main-image': `url("${images.main}")` } : undefined}><span>CASE {String(item.levelNumber).padStart(2, '0')}</span></div><div><div className="eyebrow"><span className="eyebrow-line" /> CASE BRIEFING</div><h1>{item.title}</h1><p>{item.storyIntroduction}</p></div></div>
    <div className="briefing-grid">
      <article><span className="briefing-icon"><BookOpen size={17} /></span><div><h3>What happened</h3><p>{item.description}</p></div></article>
      <article><span className="briefing-icon"><UserRound size={17} /></span><div><h3>People involved</h3><div className="briefing-people">{people.map((person) => <span key={person.name}><strong>{person.name}</strong><small>{person.role}</small></span>)}</div></div></article>
      <article><span className="briefing-icon"><CheckCircle2 size={17} /></span><div><h3>Your mission</h3><p>Examine the objects in this scene, question the people involved, connect the evidence and submit a report answering: <strong>{item.finalQuestion}</strong></p></div></article>
    </div>
    <div className="briefing-start"><div><MapPin size={16} /><span>Start at <strong>{item.roomObjects?.[0]?.location || 'the main investigation room'}</strong>. You can revisit this briefing any time.</span></div><button className="gold-button" onClick={onStart}>{revisit ? 'Return to investigation' : 'Start investigation'} <ArrowRight size={16} /></button></div>
  </section></div>;
}
