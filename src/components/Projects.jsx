import { useEffect, useRef, useState } from 'react';
import { CONFIG } from '../data.js';
import { reduceMotion, wait } from '../env.js';

const dateFr = iso => new Date(iso).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });

async function loadRepos() {
  const r = await fetch(`https://api.github.com/users/${encodeURIComponent(CONFIG.github)}/repos?per_page=100&sort=pushed`);
  if (!r.ok) throw new Error('GitHub ' + r.status);
  const site = `${CONFIG.github}.github.io`.toLowerCase(); // the repository of this page is not a project
  let list = (await r.json()).filter(x => !x.fork && x.name.toLowerCase() !== site);
  const tagged = list.filter(x => (x.topics || []).includes(CONFIG.topic));
  if (tagged.length) list = tagged;
  return list.sort((a, b) => new Date(b.pushed_at) - new Date(a.pushed_at));
}

// The request starts with the page; its result is shown once the section is reached.
const data = loadRepos();
data.catch(() => {});
const callText = `GET api.github.com/users/${CONFIG.github}/repos\nsujet : ${CONFIG.topic}, tri : dernière mise à jour`;

// The projects: a real GitHub API call, replayed on screen when the section comes into view.
export default function Projects({ onRevision }) {
  const run = useRef(null);
  const [call, setCall] = useState('');
  const [status, setStatus] = useState('En attente');
  const [result, setResult] = useState(null); // { repos } or { error }

  useEffect(() => {
    let live = true;
    const play = async () => {
      setStatus('Appel en cours…');
      if (reduceMotion) setCall(callText);
      else for (let i = 1; i <= callText.length && live; i++) { setCall(callText.slice(0, i)); await wait(14); }
      let next;
      try { next = { repos: await data }; } catch (e) { next = { error: true }; }
      if (!live) return;
      const n = next.repos?.length;
      setStatus(next.error ? 'GitHub injoignable' : n ? `${n} projet${n > 1 ? 's' : ''} trouvé${n > 1 ? 's' : ''}` : 'Aucun projet public pour l’instant');
      if (n) onRevision(dateFr(next.repos[0].pushed_at));
      setResult(next);
    };
    if (reduceMotion || !('IntersectionObserver' in window)) { play(); return () => { live = false; }; }
    const runObserver = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { runObserver.disconnect(); play(); } }, { threshold: 0.2 });
    runObserver.observe(run.current);
    return () => { live = false; runObserver.disconnect(); };
  }, [onRevision]);

  const profile = <a href={`https://github.com/${CONFIG.github}`}>mon profil GitHub</a>;
  const note = text => <li className="repo"><p className="desc">{text}</p></li>;

  return (
    <section className="band wrap" id="projets">
      <h2>Projets</h2>
      <p className="lede" style={{ marginTop: 14 }}>La liste vient de mes dépôts GitHub, chargée à chaque visite. Le dernier projet publié apparaît en premier.</p>
      <div className={result ? 'run reveal go' : 'run reveal'} ref={run}>
        <div className="run-head"><span>Appel d’outil : GitHub</span><span className="muted">{status}</span></div>
        <pre className="call"><code>{call}</code></pre>
        <ul className="repos">
          {result?.error && note(<>Impossible de charger mes projets depuis GitHub pour le moment. Ils restent visibles sur {profile}.</>)}
          {result?.repos?.length === 0 && note(<>Mes projets IA apparaîtront ici dès leur publication sur {profile}.</>)}
          {result?.repos?.map((x, i) => (
            <li key={x.id} className="repo" style={{ animationDelay: `${i * 110}ms` }}>
              <h3><a href={x.html_url || '#'}>{x.name}</a></h3>
              <div className="meta">
                <span className="lang">{x.language || 'Code'}</span>
                {x.pushed_at && <span>mis à jour le {dateFr(x.pushed_at)}</span>}
                {x.stargazers_count > 0 && <span>{x.stargazers_count} étoiles</span>}
              </div>
              <p className="desc">{x.description || 'Pas encore de description sur GitHub.'}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
