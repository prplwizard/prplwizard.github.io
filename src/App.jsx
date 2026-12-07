import { useState } from 'react';
import Nav from './components/Nav.jsx';
import Hero from './components/Hero.jsx';
import HowItWorks from './components/HowItWorks.jsx';
import Projects from './components/Projects.jsx';
import Contact from './components/Contact.jsx';

export default function App() {
  const [revision, setRevision] = useState(null); // date of the latest GitHub update, shown in the contact title block
  return (
    <>
      <Nav />
      <main>
        <Hero />
        <HowItWorks />
        <Projects onRevision={setRevision} />
        <Contact revision={revision} />
      </main>
      <footer className="wrap">Site construit avec React et Three.js. Les projets viennent de l’API publique de GitHub.</footer>
    </>
  );
}
