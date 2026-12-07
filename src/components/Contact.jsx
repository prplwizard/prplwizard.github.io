import { CONFIG, CONTACT } from '../data.js';
import { Person } from './icons.jsx';

export default function Contact({ revision }) {
  return (
    <section className="band wrap contact" id="contact">
      <div>
        <h2>Un agent à construire ?</h2>
        <p className="lede" style={{ marginTop: 16 }}>Décrivez-moi la tâche que vous voulez automatiser. Je vous dis ce qu’un agent peut en faire, et ce qu’il vaut mieux laisser à un humain.</p>
        <p className="mail"><a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a></p>
      </div>
      <div className="sheet">
        <figure className="portrait"><Person /><figcaption>Photo à venir</figcaption></figure>
        <table className="cartouche">
          <tbody>
            <tr><th scope="row">Auteur</th><td>{CONTACT.name}</td></tr>
            <tr><th scope="row">Fonction</th><td>{CONTACT.role}</td></tr>
            <tr><th scope="row">Outils</th><td>{CONTACT.tools}</td></tr>
            <tr><th scope="row">GitHub</th><td><a href={`https://github.com/${CONFIG.github}`}>github.com/{CONFIG.github}</a></td></tr>
            <tr><th scope="row">LinkedIn</th><td><a href={CONTACT.linkedin}>Voir mon profil</a></td></tr>
            <tr><th scope="row">Dernière révision</th><td>{revision || 'à la prochaine mise à jour GitHub'}</td></tr>
          </tbody>
        </table>
      </div>
    </section>
  );
}
