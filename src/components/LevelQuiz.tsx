import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from 'react';
import { lessonUrl } from '../lib/course';

interface Question {
  title: string;
  situation: string;
  question: string;
  // Les cinq réponses valent de 0 à 4 points, dans l’ordre affiché.
  choices: [string, string, string, string, string];
}

const questions: Question[] = [
  {
    title: 'Ouvrir un ticket',
    situation:
      'Ton équipe veut afficher le nombre de notifications non lues. Choisis la réponse qui ressemble le plus à ta façon de travailler aujourd’hui.',
    question: 'Quand tu reçois ce ticket, comment utilises-tu l’IA ?',
    choices: [
      'Je commence sans IA.',
      'Je pose une question dans une discussion avec l’IA.',
      'Dans mon éditeur, je m’aide de ses suggestions de code.',
      'Je lui confie une première version, puis je la relis.',
      'Je lance une suite d’étapes avec des contrôles et mon accord avant la livraison.',
    ],
  },
  {
    title: 'Préciser la demande',
    situation:
      'Le ticket ne dit pas si ouvrir le panneau suffit pour marquer une notification comme lue. Ce détail change le calcul du compteur.',
    question: 'Avant de demander du code à l’IA, que précises-tu ?',
    choices: [
      'Je ne donne pas encore de consigne.',
      'Je décris le compteur en une phrase.',
      'Je donne le contexte, les contraintes et un exemple.',
      'Je précise la règle, les tests attendus et ce qui doit rester intact.',
      'Je remplis un modèle que l’équipe réutilise pour préciser ces critères.',
    ],
  },
  {
    title: 'Tester le résultat',
    situation:
      'L’IA propose une modification. Quand tu lis une notification, le compteur passe de deux à un. Mais que se passe-t-il au deuxième clic ?',
    question: 'Comment vérifies-tu en général le code proposé ?',
    choices: [
      'Je n’ai pas encore de méthode de vérification.',
      'Je relis rapidement le code.',
      'Je relis le code et je teste le cas le plus courant.',
      'Je teste aussi les cas limites et je compare les traces au résultat attendu.',
      'Je suis une liste de contrôle commune et je lance des tests automatiques.',
    ],
  },
  {
    title: 'Protéger les données',
    situation:
      'Une erreur apparaît sur un compte. Les traces contiennent une adresse e-mail et le texte de plusieurs notifications.',
    question: 'Comment prépares-tu les exemples que tu donnes à l’IA ?',
    choices: [
      'Je n’ai pas encore de règle pour les données sensibles.',
      'Je décide au cas par cas de ce que je retire.',
      'Je remplace les informations personnelles par des exemples fictifs.',
      'Je vérifie, pour chaque type de donnée, ce que je peux transmettre.',
      'J’applique des règles écrites que l’équipe utilise et met à jour.',
    ],
  },
  {
    title: 'Modifier plusieurs fichiers',
    situation:
      'Le compteur apparaît dans le menu et sur la page du compte. Il faut modifier les deux écrans et le service qui fournit le total.',
    question: 'Quelle partie de ce travail confies-tu à l’IA ?',
    choices: [
      'Au plus, quelques lignes de code isolées.',
      'Une petite fonction, par exemple pour afficher le total.',
      'Un composant ou un service entier.',
      'La modification complète, que je supervise et vérifie.',
      'Plusieurs étapes liées, avec des tests et une validation à chaque étape.',
    ],
  },
  {
    title: 'Partager une méthode',
    situation:
      'Grâce à une consigne, tu as repéré un double décompte. Une autre personne rencontre le même problème.',
    question: 'Comment partages-tu ce qui fonctionne avec l’IA ?',
    choices: [
      'Je n’ai pas encore eu l’occasion de le faire.',
      'J’en parle quand la question se pose.',
      'J’ajoute mes consignes utiles à un dossier partagé.',
      'Je revois régulièrement les méthodes avec l’équipe.',
      'Je tiens à jour avec l’équipe des consignes, des exemples et des règles communes.',
    ],
  },
  {
    title: 'Mesurer le gain',
    situation:
      'Le compteur est prêt. L’IA a écrit le code en quelques minutes, mais il a fallu relire et corriger sa proposition.',
    question: 'Comment sais-tu si l’IA t’a fait gagner du temps ?',
    choices: [
      'Je ne le mesure pas encore.',
      'Je me fie à mon impression.',
      'Je note le temps passé et les erreurs trouvées.',
      'Je compare des tâches similaires avec et sans IA, corrections comprises.',
      'Avec l’équipe, je suis ces mesures pour décider quoi déléguer.',
    ],
  },
  {
    title: 'Garder la main',
    situation:
      'Un outil peut préparer une correction, lancer les tests et publier une nouvelle version. Ces actions n’ont pas toutes les mêmes conséquences.',
    question: 'Dans tes tâches automatisées, quand faut-il un accord humain ?',
    choices: [
      'Je n’automatise pas encore de tâche avec l’IA.',
      'J’automatise quelques actions sans règle précise.',
      'Je vérifie le résultat à la fin.',
      'Je demande une validation avant chaque action sensible.',
      'L’outil bloque ces actions et sollicite la personne responsable.',
    ],
  },
  {
    title: 'Guider un agent',
    situation:
      'Un agent peut lire les fichiers du projet, proposer des changements et exécuter des tests. Tu peux aussi garder la main sur chaque étape.',
    question: 'Comment travailles-tu avec les agents aujourd’hui ?',
    choices: [
      'Je n’utilise pas d’agent.',
      'Je fais quelques essais avec un assistant.',
      'Je guide un agent sur une tâche précise.',
      'Je supervise un agent qui enchaîne plusieurs étapes.',
      'Je coordonne plusieurs agents avec des rôles et des limites explicites.',
    ],
  },
  {
    title: 'Tirer une leçon',
    situation:
      'Après la livraison, le compteur baisse parfois deux fois. L’IA avait proposé ce calcul et les tests n’ont pas repéré le défaut.',
    question: 'Quand une erreur de ce type se produit, que changes-tu ?',
    choices: [
      'Je corrige le défaut sans changer ma façon de travailler.',
      'Je note le piège pour ma prochaine demande.',
      'J’ajoute un exemple à mes consignes et je rejoue le cas.',
      'J’ajoute un test automatique et je modifie mes étapes de vérification.',
      'Avec l’équipe, je mets à jour les contrôles communs et je suis les récidives.',
    ],
  },
];

interface Level {
  title: string;
  diagnostic: string;
  goal: string;
  plan: [string, string, string];
  lesson: string;
  recommendation: string;
}

const levels: Level[] = [
  {
    title: 'Chat',
    diagnostic:
      'Tu explores ce que l’IA peut apporter à une tâche précise. Une question courte suffit pour commencer, mais elle laisse souvent l’outil deviner les règles du projet.',
    goal: 'Formule une demande dont tu peux vérifier la réponse.',
    plan: [
      'Choisis un petit ticket. Décris le résultat attendu avec un exemple fictif.',
      'Demande deux cas de test à l’IA. Joue-les et note ce qui manque.',
      'Réutilise ta consigne sur deux autres tickets. Garde la version qui demande le moins de corrections.',
    ],
    lesson: 'bases-prompt',
    recommendation:
      'Dans « Les bases du prompt », compare une demande vague et une demande que tu peux tester.',
  },
  {
    title: 'Copilote',
    diagnostic:
      'Tu utilises l’IA pour avancer sur une partie du travail. Une suggestion peut sembler juste tout en oubliant un écran ou un cas limite.',
    goal: 'Valide un plan avant de laisser l’IA modifier plusieurs fichiers.',
    plan: [
      'Sur un ticket, écris la règle métier et un exemple où elle ne s’applique pas.',
      'Demande un plan sans code. Vérifie les fichiers concernés et ajoute un test par étape.',
      'Essaie ce plan sur deux tâches. Compare les changements au plan et note les écarts.',
    ],
    lesson: 'plan-first',
    recommendation:
      'Dans « Le principe plan-first », entraîne-toi à repérer une hypothèse avant de passer au code.',
  },
  {
    title: 'Agent guidé',
    diagnostic:
      'Tes réponses correspondent à une pratique où tu peux confier une tâche à un agent et en vérifier le résultat. Le risque, c’est que vous interprétiez différemment la même consigne.',
    goal: 'Rends tes critères de validation utilisables par une autre personne.',
    plan: [
      'Choisis une tâche limitée et écris trois résultats attendus, dont un cas limite.',
      'Fais proposer un plan à l’agent. Vérifie chaque changement avec les tests prévus.',
      'Demande à une autre personne de rejouer les tests avec tes seules consignes. Précise les étapes ambiguës.',
    ],
    lesson: 'workflow-complet',
    recommendation:
      'Suis le ticket de l’atelier pas à pas pour vérifier le plan, le code et les tests proposés par l’agent.',
  },
  {
    title: 'Automatisation supervisée',
    diagnostic:
      'Tu combines plusieurs étapes de travail avec l’IA. Une revue finale ne suffit pas si l’outil peut déjà publier un changement ou modifier des données.',
    goal: 'Définis où l’agent doit s’arrêter et qui peut autoriser la suite.',
    plan: [
      'Liste les actions d’un agent sur un projet de test. Sépare la lecture, la modification et la publication.',
      'Limite ses droits. Exige un accord avant publication et simule un refus.',
      'Rejoue trois scénarios. Vérifie dans les traces qui a autorisé chaque action et comment reprendre la main.',
    ],
    lesson: 'assistant-vs-agent',
    recommendation:
      'Dans « De l’assistant à l’agent », travaille sur les permissions et la reprise en main d’une tâche.',
  },
  {
    title: 'Multi-agents',
    diagnostic:
      'Tes réponses indiquent une pratique avancée de la supervision. Quand plusieurs agents se passent une tâche, une hypothèse du premier peut devenir une fausse certitude pour le suivant.',
    goal: 'Vérifie ce que chaque agent reçoit, décide et transmet.',
    plan: [
      'Sur un projet de test, sépare la rédaction du code et sa revue. Définis les droits de chaque agent.',
      'Introduis une consigne contradictoire dans un exemple fictif. Vérifie que le second agent signale le conflit.',
      'Compare trois essais avec un seul agent puis avec deux. Mesure les erreurs et le temps de revue avant de choisir.',
    ],
    lesson: 'system-prompts',
    recommendation:
      'Dans « Instructions système et limites de confiance », teste les règles qui séparent une instruction d’une donnée.',
  },
];

const periods = ['Jours 1 à 7', 'Jours 8 à 20', 'Jours 21 à 30'];
const maxScore = questions.length * 4;

function Arrow({ back = false }: { back?: boolean }) {
  return (
    <svg
      width="21"
      height="21"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.85"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={back ? 'M20 12H4m7 7-7-7 7-7' : 'M4 12h16m-7-7 7 7-7 7'} />
    </svg>
  );
}

// The static page is visible before React has attached the quiz handlers.
const subscribe = () => () => {};
interface LevelQuizProps {
  children?: ReactNode;
}

export default function LevelQuiz({ children }: LevelQuizProps) {
  const ready = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const [storageError, setStorageError] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);

  const finished = step === questions.length;
  const current = questions[step];
  const score = answers.reduce((sum, points) => sum + points, 0);
  const ratio = Math.round((score / maxScore) * 100);
  const level = 1 + [8, 16, 24, 32].filter((limit) => score > limit).length;
  const result = levels[level - 1];

  useEffect(() => {
    if (moved.current) heading.current?.focus();
  }, [step]);

  function goTo(next: number) {
    moved.current = true;
    setStep(next);
  }

  function handleNext() {
    if (answers[step] === undefined) return;
    if (step === questions.length - 1) {
      try {
        localStorage.setItem('placement_quiz_level', String(level));
        localStorage.setItem('placement_quiz_score', String(ratio));
        localStorage.setItem('placement_quiz_done', '1');
      } catch {
        setStorageError(true);
      }
    }
    goTo(step + 1);
  }

  function handleRestart() {
    setAnswers([]);
    setStorageError(false);
    goTo(0);
  }

  return (
    <div className="placement">
      <aside className="quiz-overview" aria-label="Progression du quiz">
        {children}
        <div className="quiz-heading">
          <h1>Quiz de placement</h1>
          <span>
            {step} sur {questions.length}
          </span>
          <progress
            value={step}
            max={questions.length}
            aria-label="Progression du quiz"
          />
        </div>
        <ol className="quiz-steps" aria-label="Les étapes">
          {questions.map(({ title }, index) => (
            <li
              key={title}
              data-done={index < step || undefined}
              aria-current={index === step ? 'step' : undefined}
            >
              <span aria-hidden="true">{index < step ? '✓' : index + 1}</span>
              {title}
            </li>
          ))}
        </ol>
        {!finished && (
          <p className="quiz-note">
            À la fin, tu obtiens un plan sur 30 jours. Seuls ton niveau et ton
            score sont enregistrés sur cet appareil.
          </p>
        )}
      </aside>

      {finished ? (
        <section className="quiz-summary" aria-labelledby="quiz-result-title">
          <div className="quiz-meta">
            <span>Ton diagnostic</span>
            <span>Score : {ratio} %</span>
          </div>
          <h2 id="quiz-result-title" tabIndex={-1} ref={heading}>
            Niveau {level} · {result.title}
          </h2>
          <div className="quiz-diagnostic">
            <p>{result.diagnostic}</p>
            <p>
              <strong>Ton objectif : </strong>
              {result.goal}
            </p>
          </div>
          <h3>Ton plan sur 30 jours</h3>
          <ol className="quiz-plan">
            {result.plan.map((task, index) => (
              <li key={task}>
                <strong>{periods[index]}</strong> {task}
              </li>
            ))}
          </ol>
          <p className="quiz-recommendation">{result.recommendation}</p>
          {storageError && (
            <p role="status" className="storage-error">
              Tu peux lire ton résultat ici, mais ton navigateur empêche son
              enregistrement sur cet appareil.
            </p>
          )}
          <div className="quiz-controls">
            <button type="button" onClick={handleRestart}>
              Refaire le quiz
            </button>
            <a className="quiz-primary" href={lessonUrl(result.lesson)}>
              Commencer la leçon <Arrow />
            </a>
          </div>
        </section>
      ) : (
        <form
          className="quiz-stage"
          onSubmit={(event) => {
            event.preventDefault();
            handleNext();
          }}
        >
          <div className="quiz-meta">
            <span>4 minutes · 5 niveaux</span>
            <span aria-live="polite" aria-atomic="true">
              Question {step + 1} / {questions.length}
            </span>
          </div>
          <h2 ref={heading} tabIndex={-1}>
            {current.title}
          </h2>
          <p>{current.situation}</p>
          <fieldset key={step} disabled={!ready}>
            <legend>{current.question}</legend>
            {current.choices.map((choice, index) => (
              <label className="quiz-option" key={choice}>
                <input
                  type="radio"
                  name="answer"
                  value={index}
                  checked={answers[step] === index}
                  onChange={() => {
                    const next = [...answers];
                    next[step] = index;
                    setAnswers(next);
                  }}
                />
                <span aria-hidden="true">{'ABCDE'[index]}</span>
                {choice}
              </label>
            ))}
          </fieldset>
          <div className="quiz-controls">
            {step > 0 && (
              <button type="button" onClick={() => goTo(step - 1)}>
                <Arrow back /> Précédent
              </button>
            )}
            <button
              className="quiz-primary"
              type="submit"
              disabled={answers[step] === undefined}
            >
              {step < questions.length - 1 ? 'Continuer' : 'Voir mon niveau'}{' '}
              <Arrow />
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
