import { useEffect, useRef, useState } from 'react';
import { STEPS } from '../data.js';
import { wideQuery } from '../env.js';
import Circuit from './Circuit.jsx';
import ParticleScene from './ParticleScene.jsx';

// On wide screens the section is pinned and the active step follows the scroll; -1 shows every step at once.
export default function HowItWorks() {
  const story = useRef(null);
  const [step, setStep] = useState(0);

  useEffect(() => {
    let ticking = false;
    const update = () => {
      ticking = false;
      if (!story.current) return;
      if (!wideQuery.matches) return setStep(-1);
      const r = story.current.getBoundingClientRect(), span = r.height - innerHeight;
      const p = Math.min(1, Math.max(0, -r.top / Math.max(span, 1)));
      setStep(Math.min(4, Math.floor(p * 5)));
    };
    const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
    addEventListener('scroll', onScroll, { passive: true });
    addEventListener('resize', onScroll);
    update();
    return () => { removeEventListener('scroll', onScroll); removeEventListener('resize', onScroll); };
  }, []);

  return (
    <section className="story" id="methode" ref={story}>
      <div className="pin wrap">
        <div className="steps">
          <h2>Comment fonctionne un agent</h2>
          <ol>
            {STEPS.map((s, i) => (
              <li key={s.title} className={step === -1 || step === i ? 'on' : undefined}><h3>{s.title}</h3><p>{s.text}</p></li>
            ))}
          </ol>
        </div>
        <div className="fig-scroll">
          <ParticleScene step={step} story={story} />
          <Circuit step={step} />
        </div>
      </div>
    </section>
  );
}
