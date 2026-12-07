import { useEffect, useRef, useState } from 'react';

// Canvas behind the diagram. Three.js is loaded on its own, after the rest of the page.
export default function ParticleScene({ step, story }) {
  const canvas = useRef(null), stepRef = useRef(step);
  const [failed, setFailed] = useState(false);

  useEffect(() => { stepRef.current = step; }, [step]);

  useEffect(() => {
    let stop = () => {}, cancelled = false;
    import('../particles.js')
      .then(({ startParticles }) => { if (!cancelled) stop = startParticles(canvas.current, story.current, () => stepRef.current); })
      .catch(() => setFailed(true)); // no WebGL or no network: the diagram simply has no background
    return () => { cancelled = true; stop(); };
  }, [story]);

  return failed ? null : <canvas className="net" ref={canvas} aria-hidden="true" />;
}
