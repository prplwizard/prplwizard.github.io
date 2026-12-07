import { useEffect, useState } from 'react';
import { TASKS } from '../data.js';
import { reduceMotion, wait } from '../env.js';
import { Check } from './icons.jsx';

// The agent at work: it types a goal, then ticks off its plan, one task after another.
function AgentConsole() {
  const [task, setTask] = useState(0);
  const [goal, setGoal] = useState(TASKS[0].goal);
  const [done, setDone] = useState(reduceMotion ? TASKS[0].steps.length : 0); // steps ticked off
  const [running, setRunning] = useState(-1); // step in progress
  const [busy, setBusy] = useState(!reduceMotion);

  useEffect(() => {
    if (reduceMotion) return;
    let live = true;
    (async () => {
      for (let t = 0; live; t++) {
        const k = t % TASKS.length, { goal, steps } = TASKS[k];
        setTask(k); setDone(0); setRunning(-1); setBusy(true); setGoal('');
        for (let i = 1; i <= goal.length && live; i++) { setGoal(goal.slice(0, i)); await wait(30); }
        await wait(350);
        for (let s = 0; s < steps.length && live; s++) { setRunning(s); await wait(700); setDone(s + 1); }
        setRunning(-1); setBusy(false);
        await wait(2800);
      }
    })();
    return () => { live = false; };
  }, []);

  const stepClass = i => [(i < done || i === running) && 'shown', i === running && i >= done && 'run', i < done && 'done'].filter(Boolean).join(' ');

  return (
    <div>
      <div className="console">
        <div className="c-head">
          <span className={busy ? 'state busy' : 'state'}><span className="led" /><span>{busy ? 'Agent en cours' : 'Terminé'}</span></span>
          <span>Démonstration</span>
        </div>
        <p className="c-label">Objectif</p>
        <p className="goal"><span>{goal}</span><span className="caret" aria-hidden="true" /></p>
        <ol className="plan">
          {TASKS[task].steps.map((s, i) => (
            <li key={`${task}-${i}`} className={stepClass(i)}><span className="box"><Check /></span><span>{s}</span></li>
          ))}
        </ol>
      </div>
      <p className="note">Exemples de tâches que l’on confie à un agent, pas des projets réels.</p>
    </div>
  );
}

export default function Hero() {
  return (
    <section className="hero wrap">
      <h1>Développeur agentique IA</h1>
      <div className="hero-grid">
        <div>
          <p className="lede">Je construis des agents IA qui font le vrai travail : ils planifient, utilisent vos outils et vous rendent compte de ce qu’ils ont fait.</p>
          <div className="ctas">
            <a className="btn" href="#projets">Voir mes projets</a>
            <a className="btn ghost" href="#contact">Me contacter</a>
          </div>
        </div>
        <AgentConsole />
      </div>
    </section>
  );
}
