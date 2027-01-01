import { completeLesson, refreshProgress } from './progress';

interface Attempt {
  current: number;
  answers: number[];
  tries: number[];
}

function restore(key: string, count: number): Attempt {
  try {
    const saved: Attempt = JSON.parse(localStorage.getItem(key) ?? 'null');
    if (
      saved &&
      Number.isInteger(saved.current) &&
      saved.current >= 0 &&
      saved.current <= count &&
      Array.isArray(saved.answers) &&
      saved.answers.length === count &&
      saved.answers.every((a) => Number.isInteger(a) && a >= -1 && a <= 2) &&
      Array.isArray(saved.tries) &&
      saved.tries.length === 2 &&
      saved.tries.every((t) => [0, 1, 2].includes(t))
    )
      return saved;
  } catch {
    /* La leçon fonctionne également en mémoire. */
  }
  return { current: 0, answers: Array(count).fill(-1), tries: [0, 0] };
}

function wireSimulation(
  article: HTMLElement,
  tries: number[],
  save: () => void,
) {
  const models = Array.from(article.querySelectorAll<HTMLElement>('.model'));
  function update() {
    models.forEach((model, k) => {
      const n = tries[k];
      model.querySelector('output')!.textContent = String(
        k === 0 ? 2 - n : 2 - Math.min(1, n),
      );
      model.querySelector('p')!.textContent =
        'A ' + (n ? 'lue' : 'non lue') + ' · B non lue';
      const button = model.querySelector('button')!;
      button.disabled = n === 2;
      button.textContent =
        n === 2
          ? 'Deux envois effectués'
          : n === 1
            ? 'Rejouer la lecture'
            : 'Marquer A comme lue';
    });
    const ready = tries.every((t) => t === 2);
    article.querySelector<HTMLElement>('.reset span')!.textContent = ready
      ? 'Compare les deux compteurs. B est toujours non lue.'
      : 'Effectue les deux envois dans chaque version pour répondre.';
    article.querySelector<HTMLElement>('.question')!.hidden =
      !ready && !article.querySelector('.answer.good');
  }
  models.forEach(
    (model, k) =>
      (model.querySelector('button')!.onclick = () => {
        tries[k]++;
        update();
        save();
      }),
  );
  const reset = article.querySelector<HTMLButtonElement>('.reset button')!;
  reset.onclick = () => {
    tries.fill(0);
    update();
    save();
  };
  reset.disabled = false;
  update();
  return update;
}

export function initWorkshop() {
  const root = document.querySelector<HTMLElement>('#lesson')!;
  const { course = '', slug = '' } = root.dataset;
  const key = 'traversee:v1:' + course + ':' + slug;
  const exercises = Array.from(
    root.querySelectorAll<HTMLElement>('[data-key]'),
  );
  const buttons = Array.from(
    root.querySelectorAll<HTMLButtonElement>('#steps button'),
  );
  const count = exercises.length;
  const summary = root.querySelector<HTMLElement>('#summary')!;
  const crumb = root.querySelector<HTMLElement>('.crumb')!;
  const error = root.querySelector<HTMLElement>('#save-error')!;
  const menu = root.querySelector<HTMLButtonElement>('#menu')!;
  const state = restore(key, count);
  const correct = (i: number) =>
    state.answers[i] === Number(exercises[i].dataset.key);
  const score = () => exercises.filter((_, i) => correct(i)).length;
  const simulations: (() => void)[] = [];
  function save() {
    try {
      localStorage.setItem(key, JSON.stringify(state));
      localStorage.setItem('last_' + course, slug);
      error.hidden = score() !== count || completeLesson(course, slug);
    } catch {
      error.hidden = false;
    }
    refreshProgress();
  }
  error.querySelector('button')!.onclick = save;
  function toggle(open: boolean) {
    menu.setAttribute('aria-expanded', String(open));
    root.querySelector('#steps')!.classList.toggle('expanded', open);
  }
  menu.onclick = () => toggle(menu.getAttribute('aria-expanded') !== 'true');
  menu.disabled = false;
  function next(i: number) {
    for (let d = 1; d <= count; d++) {
      const j = (i + d) % count;
      if (!correct(j)) return j;
    }
    return count;
  }
  function paint() {
    root.querySelector('#count')!.textContent = score() + ' sur ' + count;
    root.querySelector('progress')!.value = score();
    root.querySelector('#step-index')!.textContent =
      state.current === count
        ? 'Bilan'
        : 'Étape ' + (state.current + 1) + ' sur ' + count;
    crumb.hidden = state.current === count;
    buttons.forEach((b, i) => {
      b.classList.toggle('done', correct(i));
      const label = b.querySelector(':scope > span')!.textContent;
      b.setAttribute(
        'aria-label',
        i + 1 + ' · ' + label + (correct(i) ? ' · réussie' : ''),
      );
      if (state.current === i) b.setAttribute('aria-current', 'step');
      else b.removeAttribute('aria-current');
    });
    exercises.forEach((article, i) => {
      article.hidden = state.current !== i;
      const answer = state.answers[i];
      article
        .querySelectorAll<HTMLButtonElement>('.answer')
        .forEach((choice, k) => {
          choice.setAttribute('aria-pressed', String(answer === k));
          choice.classList.toggle('good', correct(i) && answer === k);
          choice.disabled = correct(i);
        });
      article
        .querySelectorAll<HTMLElement>('.response')
        .forEach((hint, k) => (hint.hidden = k !== answer));
      const forward = article.querySelector<HTMLButtonElement>('.forward')!;
      forward.hidden = !correct(i);
      const n = next(i);
      forward.querySelector('span')!.textContent =
        n === count
          ? 'Voir mon bilan'
          : n === i + 1
            ? 'Étape suivante'
            : 'Revenir à l’étape ' + (n + 1);
    });
    summary.hidden = state.current !== count;
  }
  function show(i: number) {
    state.current = i;
    toggle(false);
    paint();
    save();
    const title = (exercises[i] ?? summary).querySelector('h1')!;
    title.focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: 'instant' });
  }
  exercises.forEach((article, i) => {
    buttons[i].onclick = () => show(i);
    buttons[i].disabled = false;
    article
      .querySelectorAll<HTMLButtonElement>('.answer')
      .forEach((button, j) => {
        button.onclick = () => {
          state.answers[i] = j;
          paint();
          save();
          const feedback = article.querySelector<HTMLElement>(
            '.response:not([hidden])',
          )!;
          feedback.scrollIntoView({ block: 'nearest' });
          if (correct(i))
            article.querySelector<HTMLButtonElement>('.forward')!.focus();
        };
      });
    const prev = article.querySelector<HTMLButtonElement>('.previous');
    if (prev) {
      prev.onclick = () => show(i - 1);
      prev.disabled = false;
    }
    article.querySelector<HTMLButtonElement>('.forward')!.onclick = () =>
      show(next(i));
  });
  root.querySelector<HTMLButtonElement>('#restart')!.onclick = () => {
    state.tries.fill(0);
    state.answers.fill(-1);
    show(0);
    simulations.forEach((update) => update());
  };
  if (state.current === count && score() !== count) state.current = 0;
  paint();
  for (const article of exercises) {
    if (article.querySelector('.simulation'))
      simulations.push(wireSimulation(article, state.tries, save));
  }
  refreshProgress();
  window.addEventListener('pageshow', refreshProgress);
}
