// Pseudo GitHub et sujet (topic) des projets IA ; si aucun dépôt ne porte ce sujet, tous les dépôts publics s'affichent.
export const CONFIG = { github: 'prplwizard', topic: 'ai' };

export const CONTACT = {
  name: 'Briac Dassier',
  role: 'Développeur agentique IA',
  email: 'briacdassier@gmail.com',
  tools: 'Python, TypeScript, Claude, OpenAI, MCP, RAG',
  linkedin: 'https://fr.linkedin.com/in/briac-dassier-6aa1882a9'
};

// Exemples de tâches jouées par l'agent de l'en-tête.
export const TASKS = [
  { goal: 'Trie les e-mails du support et prépare une réponse pour chacun.', steps: ['Lire les e-mails non traités', 'Les classer par sujet et par urgence', 'Rédiger un brouillon de réponse pour chacun', 'Vous laisser valider avant l’envoi'] },
  { goal: 'Résume chaque nouveau ticket et range-le dans le bon projet.', steps: ['Récupérer les nouveaux tickets', 'Résumer chacun en deux lignes', 'Choisir le projet concerné', 'Mettre à jour le tableau de suivi'] },
  { goal: 'Prépare les notes de version à partir des derniers commits.', steps: ['Lire les commits depuis la dernière version', 'Regrouper les changements par thème', 'Rédiger les notes de version', 'Ouvrir une pull request pour relecture'] }
];

export const STEPS = [
  { title: 'Objectif', text: 'Vous décrivez le résultat voulu, en langage courant. Pas besoin de cahier des charges technique.' },
  { title: 'Plan', text: 'Le modèle de langage découpe l’objectif en étapes, en s’appuyant sur sa mémoire : le contexte de votre activité et vos documents.' },
  { title: 'Action', text: 'L’agent utilise vos outils pour avancer : messagerie, base de données, API, GitHub. Je choisis et je sécurise chacun de ces accès.' },
  { title: 'Observation', text: 'Il lit le résultat de chaque action, vérifie qu’il va dans le bon sens et corrige le tir si besoin.' },
  { title: 'Réponse', text: 'Il vous rend le travail terminé, avec le détail de ce qu’il a fait pour que vous puissiez tout vérifier.' }
];
