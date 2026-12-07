import { ArrowUpRight, LockKeyhole, CheckCircle2, Clock3 } from 'lucide-react';
import { caseImages } from '../caseImages.js';

export default function CaseCard({ item, locked, completed, onOpen }) {
  const images = caseImages(item.levelNumber);
  return <article className={`case-card ${locked ? 'is-locked' : ''}`}>
    <div className={`case-art ${item.environment}`} style={images.main ? { '--case-main-image': `url("${images.main}")` } : undefined}><span>CASE {String(item.levelNumber).padStart(2, '0')}</span><div className="art-glow" /></div>
    <div className="case-card-body">
      <div className="case-kicker"><span><Clock3 size={13} /> {item.estimatedDuration}</span></div>
      <h3>{item.title}</h3><p>{item.description}</p>
      <button className="text-button" disabled={locked} onClick={onOpen}>{locked ? <><LockKeyhole size={15} /> Locked</> : completed ? <><CheckCircle2 size={15} /> Review Case</> : <>Open case <ArrowUpRight size={15} /></>}</button>
    </div>
  </article>;
}
