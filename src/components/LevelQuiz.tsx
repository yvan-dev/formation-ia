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
  tip: string;
}

const questions: Question[] = [
  {
    title: 'Choisir ce que tu délègues',
    situation:
      'On te demande d’ajouter un compteur de notifications non lues. Pense à tes dernières tâches de développement, plutôt qu’à ce que tu aimerais faire demain.',
    question: 'Quelle place l’IA a-t-elle dans ton travail habituel ?',
    choices: [
      'Je n’utilise pas encore l’IA pour ces tâches.',
      'Je lui demande des explications ou un exemple isolé.',
      'Je m’aide de ses suggestions dans les fichiers que je modifie.',
      'Je lui confie des modifications limitées, puis je vérifie le travail.',
      'Je délègue régulièrement plusieurs étapes, avec des points d’arrêt vérifiés.',
    ],
    tip: 'Une discussion suffit parfois. Déléguer davantage n’est utile que si tu peux vérifier le résultat.',
  },
  {
    title: 'Clarifier le besoin',
    situation:
      'Le ticket ne précise pas ce qui marque une notification comme lue. L’IA pourrait décider à ta place sans te le signaler.',
    question: 'Comment prépares-tu habituellement une demande à l’IA ?',
    choices: [
      'Je n’ai pas encore préparé de demande de ce genre.',
      'Je décris en quelques mots ce que je veux obtenir.',
      'Je donne la règle confirmée et un exemple de résultat attendu.',
      'Je précise aussi les cas particuliers et ce qui ne doit pas changer.',
      'Je fais systématiquement valider les règles et les critères avant toute modification.',
    ],
    tip: 'Une règle de lecture décidée par l’équipe évite de laisser l’IA inventer le comportement du compteur.',
  },
  {
    title: 'Donner le contexte utile',
    situation:
      'Le compteur figure dans deux écrans. L’IA ne connaît pas forcément ces écrans ni le service qui fournit le total.',
    question: 'Comment aides-tu l’IA à comprendre le projet ?',
    choices: [
      'Je n’ai pas encore l’habitude de lui donner du contexte.',
      'Je lui montre le morceau de code qui me pose problème.',
      'Je joins les fichiers utiles et les règles à respecter.',
      'Je lui fais repérer les dépendances et signaler ce qui lui manque.',
      'Je maintiens des repères communs vérifiés et limite les fichiers accessibles à chaque tâche.',
    ],
    tip: 'Mieux vaut quelques fichiers pertinents que tout le projet sans explication.',
  },
  {
    title: 'Protéger les informations',
    situation:
      'Pour expliquer un défaut, tu disposes d’un journal d’erreurs contenant des adresses e-mail et des identifiants de connexion.',
    question:
      'Que fais-tu en pratique avant de partager un extrait avec l’IA ?',
    choices: [
      'Je n’ai pas encore de méthode pour préparer ces extraits.',
      'Je retire les informations sensibles que je remarque.',
      'Je crée un exemple fictif, sans identifiant réel ni secret.',
      'Je vérifie aussi que l’outil est autorisé et que l’extrait est nécessaire.',
      'J’applique ces règles et je vérifie les restrictions d’accès de l’outil.',
    ],
    tip: 'Un exemple fictif minimal permet souvent de reproduire un défaut sans divulguer de données réelles.',
  },
  {
    title: 'Préparer les changements',
    situation:
      'La modification concerne le menu, la page du compte et le service qui calcule le total. Un changement oublié peut désynchroniser les deux écrans.',
    question:
      'Comment abordes-tu une modification de plusieurs fichiers avec l’IA ?',
    choices: [
      'Je n’ai pas encore fait ce type de modification avec l’IA.',
      'Je lui demande de suggérer une façon de procéder.',
      'Je lui fais proposer un plan, que je relis avant de modifier le code.',
      'Je vérifie les fichiers, les hypothèses et les tests prévus avant de lui déléguer le travail.',
      'Je fais exécuter des étapes bornées dont je vérifie les résultats avant la suite.',
    ],
    tip: 'Un plan relu avant le code rend les oublis et les hypothèses plus faciles à repérer.',
  },
  {
    title: 'Vérifier le résultat',
    situation:
      'Avec deux notifications non lues, le compteur passe à un après le premier clic. L’IA annonce que la correction fonctionne.',
    question: 'Sur quoi t’appuies-tu pour accepter le code proposé ?',
    choices: [
      'Je n’ai pas encore vérifié de code proposé par l’IA.',
      'Je relis le code pour voir s’il me paraît correct.',
      'Je relis les modifications et je reproduis le cas courant.',
      'Je rejoue aussi les cas limites, par exemple deux clics sur la même notification.',
      'Je vérifie les tests automatiques, leurs résultats et les cas oubliés avant chaque livraison.',
    ],
    tip: 'Une correction annoncée n’est pas une preuve. Rejouer deux fois le même clic peut révéler un défaut caché.',
  },
  {
    title: 'Garder la main',
    situation:
      'L’outil qui a préparé le compteur peut aussi lancer des commandes et publier une version. Certaines actions sont difficiles à annuler.',
    question: 'Comment limites-tu les actions que l’IA peut effectuer ?',
    choices: [
      'Je n’ai pas encore utilisé d’outil qui agit sur le projet.',
      'Je surveille ses actions sans avoir défini de limites précises.',
      'Je limite les fichiers et les commandes auxquels il a accès.',
      'Je vérifie ses droits et garde la décision avant toute action sensible.',
      'Je teste aussi que l’outil bloque une action non autorisée ou refusée.',
    ],
    tip: 'Les permissions de l’outil, et pas seulement les consignes écrites, doivent empêcher les actions non autorisées.',
  },
  {
    title: 'Répartir le travail',
    situation:
      'Une correction est prête. Tu pourrais la relire seul, demander une seconde analyse à l’IA ou séparer la correction et sa revue entre plusieurs outils.',
    question: 'Comment organises-tu réellement cette revue ?',
    choices: [
      'Je fais la revue sans IA.',
      'Je demande ponctuellement un avis à l’IA.',
      'Je lui donne des critères de revue et je vérifie ses remarques.',
      'Je sépare la correction de la revue, puis je tranche les désaccords.',
      'Je coordonne plusieurs agents avec des responsabilités distinctes et des passages de relais vérifiés.',
    ],
    tip: 'Une deuxième analyse n’apporte de valeur que si elle permet de vérifier autre chose que la première.',
  },
  {
    title: 'Mesurer le gain réel',
    situation:
      'L’IA a écrit la correction en quelques minutes, mais les retouches et les vérifications ont pris une heure.',
    question: 'Comment évalues-tu le bénéfice de l’IA sur tes tâches ?',
    choices: [
      'Je n’ai pas encore évalué ce bénéfice.',
      'Je me fie au temps que je pense avoir gagné.',
      'Je note le temps total, relecture et corrections comprises.',
      'Je compare des tâches similaires avec et sans IA, en tenant compte des défauts.',
      'Je répète ces comparaisons et je réduis la délégation si elle n’apporte rien.',
    ],
    tip: 'Le temps de génération seul ne dit rien du gain réel. Compte aussi la revue, les retouches et les défauts restants.',
  },
  {
    title: 'Apprendre des erreurs',
    situation:
      'Un défaut revient après la livraison : une même notification peut être décomptée deux fois. Les vérifications précédentes ne l’ont pas détecté.',
    question:
      'Que fais-tu habituellement pour éviter que le problème se répète ?',
    choices: [
      'Je n’ai pas encore de méthode de retour sur ces erreurs.',
      'Je corrige le défaut et retiens le piège pour la prochaine fois.',
      'Je garde un exemple reproductible et améliore mes consignes.',
      'J’ajoute un test qui échoue avant la correction et je revois mes contrôles.',
      'Je réutilise ces contrôles sur des tâches similaires et vérifie si le défaut revient.',
    ],
    tip: 'Un exemple reproductible et un test ciblé évitent de compter uniquement sur la mémoire de l’outil ou la tienne.',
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
      'Tes réponses indiquent un usage encore ponctuel ou une découverte de l’IA. Commence par une petite tâche dont tu connais déjà le résultat attendu.',
    goal: 'Savoir formuler une demande et vérifier sa réponse sans données réelles.',
    plan: [
      'Choisis une petite tâche. Décris la règle, les limites et un exemple fictif.',
      'Demande deux cas de test à l’IA, puis vérifie toi-même leurs résultats.',
      'Essaie la même méthode sur deux autres tâches. Note le temps total et les corrections nécessaires.',
    ],
    lesson: 'bases-prompt',
    recommendation:
      'Dans « Les bases du prompt », compare une demande vague et une demande que tu peux tester.',
  },
  {
    title: 'Copilote',
    diagnostic:
      'Tes réponses correspondent à un usage où tu avances avec des suggestions de code. Pour éviter les corrections en cascade, précise le besoin avant de modifier les fichiers.',
    goal: 'Relire un plan et définir des tests avant toute modification assistée.',
    plan: [
      'Sur une tâche, écris la règle attendue, les fichiers concernés et un cas particulier.',
      'Demande un plan sans code. Repère les hypothèses, puis vérifie les tests proposés.',
      'Rejoue ces contrôles sur deux tâches. Compare les changements au plan et note les écarts.',
    ],
    lesson: 'plan-first',
    recommendation:
      'Dans « Le principe plan-first », entraîne-toi à repérer une hypothèse avant de passer au code.',
  },
  {
    title: 'Agent guidé',
    diagnostic:
      'Tes réponses se rapprochent d’un travail avec un agent guidé : un outil qui peut lire, modifier et tester le code. L’enjeu est de vérifier ses actions autant que le résultat final.',
    goal: 'Pouvoir démontrer qu’une modification limitée répond bien à la demande.',
    plan: [
      'Définis le périmètre d’une tâche de test, les fichiers modifiables et trois résultats attendus.',
      'Fais proposer un plan. Vérifie les changements et rejoue les tests, dont un cas limite.',
      'Fais relire la modification et les tests sans te fier au compte rendu de l’agent. Corrige les critères manquants.',
    ],
    lesson: 'workflow-complet',
    recommendation:
      'Suis le ticket de l’atelier pas à pas pour vérifier le plan, le code et les tests proposés par l’agent.',
  },
  {
    title: 'Automatisation supervisée',
    diagnostic:
      'Tes réponses indiquent des habitudes de travail plus structurées avec l’IA. Si tu automatises plusieurs étapes, une revue finale arrive trop tard pour une action sensible déjà exécutée.',
    goal: 'Vérifier où l’outil doit s’arrêter et qui peut autoriser la suite.',
    plan: [
      'Sur un projet de test, distingue les actions de lecture, de modification et de publication.',
      'Limite les droits de l’outil. Simule un accord et un refus avant une action sensible.',
      'Rejoue un échec et vérifie que l’outil s’arrête, laisse une trace et permet de reprendre la main.',
    ],
    lesson: 'assistant-vs-agent',
    recommendation:
      'Dans « De l’assistant à l’agent », travaille sur les permissions et la reprise en main d’une tâche.',
  },
  {
    title: 'Multi-agents',
    diagnostic:
      'Tes réponses te placent dans le haut de cette grille de pratiques. Cela ne prouve pas une maîtrise des systèmes multi-agents. Si tu en utilises, vérifie que chaque outil apporte une contribution distincte.',
    goal: 'Comparer une tâche avec un seul agent et avec plusieurs, sans perdre le contrôle.',
    plan: [
      'Sur un projet de test, sépare la correction et sa revue. Définis les droits et les éléments transmis à chaque agent.',
      'Introduis une hypothèse non vérifiée dans le compte rendu du premier. Vérifie que le second la contrôle et ne la prend pas pour acquise.',
      'Compare trois essais avec un seul agent puis avec deux. Garde la méthode la plus simple à qualité égale, temps de revue compris.',
    ],
    lesson: 'system-prompts',
    recommendation:
      'Dans « Instructions système et limites de confiance », définis ce que chaque outil peut recevoir et faire. Vérifie les droits séparément des consignes.',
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

function Check() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.85"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M4 12l5 5L20 6" />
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
  const [stepsOpen, setStepsOpen] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);

  const finished = step === questions.length;
  const current = questions[step];
  const score = answers.reduce((sum, points) => sum + points, 0);
  const ratio = Math.round((score / maxScore) * 100);
  const level = 1 + [8, 16, 24, 32].filter((limit) => score > limit).length;
  const result = levels[level - 1];
  const selected = answers[step];
  const priority =
    [3, 5, 6, 1, 4].find((index) => answers[index] === 0) ??
    [3, 5, 6, 1, 4].find((index) => answers[index] === 1);

  useEffect(() => {
    if (moved.current) heading.current?.focus();
  }, [step]);

  function goTo(next: number) {
    moved.current = true;
    setStepsOpen(false);
    setStep(next);
  }

  function handleNext() {
    if (!ready || selected === undefined) return;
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
        <div className="quiz-cover">{children}</div>
        <div className="quiz-heading">
          <h1>Quiz de placement</h1>
          <span>
            {answers.length} sur {questions.length}
          </span>
          <progress
            value={answers.length}
            max={questions.length}
            aria-label="Progression du quiz"
          />
        </div>
        <button
          className="quiz-menu"
          type="button"
          disabled={!ready}
          aria-expanded={stepsOpen}
          aria-controls="quiz-steps-panel"
          onClick={() => setStepsOpen((open) => !open)}
        >
          Les questions
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.85"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="m5 8 7 7 7-7" />
          </svg>
        </button>
        <div
          id="quiz-steps-panel"
          className="quiz-steps-panel"
          data-expanded={stepsOpen}
        >
          <ol className="quiz-steps" aria-label="Les questions">
            {questions.map(({ title }, index) => {
              const answered = answers[index] !== undefined;
              const active = index === step;
              return (
                <li
                  key={title}
                  data-done={answered || undefined}
                  aria-current={active ? 'step' : undefined}
                >
                  <span className="quiz-stop" aria-hidden="true">
                    {answered && !active ? <Check /> : index + 1}
                  </span>
                  <span>
                    {title}
                    {answered && (
                      <span className="quiz-sr-only">, réponse choisie</span>
                    )}
                  </span>
                </li>
              );
            })}
          </ol>
          {!finished && (
            <p className="quiz-note">
              10 questions sur tes habitudes, puis un plan sur 30 jours. Seuls
              ton niveau, ton score et la fin du quiz sont enregistrés sur cet
              appareil.
            </p>
          )}
        </div>
      </aside>

      {finished ? (
        <section className="quiz-summary" aria-labelledby="quiz-result-title">
          <h2 id="quiz-result-title" tabIndex={-1} ref={heading}>
            Niveau {level} · {result.title}
          </h2>
          <p className="quiz-score">
            Score déclaratif : {score} / {maxScore} ({ratio} %)
          </p>
          <div className="quiz-diagnostic">
            <p>{result.diagnostic}</p>
            <p>
              Ce repère reflète tes réponses, pas une note de compétence ni une
              certification. Un usage simple et bien maîtrisé peut être le
              meilleur choix.
            </p>
          </div>
          {level >= 3 && priority !== undefined && (
            <p className="quiz-priority">
              <strong>
                Avant d’aller plus loin :{' '}
                {questions[priority].title.toLowerCase()}.
              </strong>{' '}
              {questions[priority].tip}
            </p>
          )}
          <h3>Ton plan sur 30 jours</h3>
          <p className="quiz-goal">
            <strong>Ton objectif :</strong> {result.goal}
          </p>
          <ol className="quiz-plan">
            {result.plan.map((task, index) => (
              <li key={task}>
                <strong>{periods[index]}</strong> {task}
              </li>
            ))}
          </ol>
          <p className="quiz-recommendation">
            <strong>La prochaine leçon</strong>
            {result.recommendation}
          </p>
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
          {step === 0 && (
            <p className="quiz-instruction">
              Choisis ce que tu fais réellement, même si tu n’as pas encore
              utilisé l’IA. Il n’y a pas de bonne ou de mauvaise réponse.
            </p>
          )}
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
                <span className="quiz-stop" aria-hidden="true">
                  {'ABCDE'[index]}
                </span>
                <span>{choice}</span>
              </label>
            ))}
          </fieldset>
          <div className="quiz-feedback" role="status" aria-atomic="true">
            {!ready ? (
              <p>Le quiz se charge…</p>
            ) : selected !== undefined ? (
              <p className="quiz-response">
                <strong>Choix noté. </strong>
                {current.tip}
              </p>
            ) : (
              <p>Choisis la réponse qui correspond le mieux à ta pratique.</p>
            )}
          </div>
          <div className="quiz-controls">
            {step > 0 && (
              <button type="button" onClick={() => goTo(step - 1)}>
                <Arrow back /> Précédent
              </button>
            )}
            <button
              className="quiz-primary"
              type="submit"
              disabled={!ready || selected === undefined}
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
