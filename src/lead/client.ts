import { otherService, skipCalendar, utmKeys, validateLead } from './fields';

function attribution() {
  const storageKey = 'growth-automate:attribution';
  const params = new URLSearchParams(location.search);
  const current = Object.fromEntries(utmKeys.map(key => [key, params.get(key)?.trim() || '']));
  current.utm_source ||= 'organic';
  current.referrer = document.referrer;
  try {
    const saved = sessionStorage.getItem(storageKey);
    if (saved && !utmKeys.some(key => params.has(key))) return JSON.parse(saved);
    sessionStorage.setItem(storageKey, JSON.stringify(current));
  } catch {
    // Formularz działa również przy zablokowanym sessionStorage.
  }
  return current;
}

export function setupLeadForm(form: HTMLFormElement) {
  const tracking = attribution();
  const steps = Array.from(form.querySelectorAll<HTMLElement>('[data-step]'));
  const progress = form.querySelector('progress')!;
  const counter = form.querySelector('.progress span')!;
  const back = form.querySelector<HTMLButtonElement>('button[type="button"]')!;
  const next = form.querySelector<HTMLButtonElement>('button[type="submit"]')!;
  const nextLabel = next.querySelector('span')!;
  const alert = form.querySelector('#send-error')!;
  const volumeQuestion = form.querySelector('#volume-question')!;
  let index = 0;

  function updateForm() {
    const values = new FormData(form);
    const other = values.get('serviceType') === otherService;
    const input = form.querySelector<HTMLInputElement>('input[name="otherService"]')!;
    input.disabled = !other;
    input.closest<HTMLElement>('[data-extra]')!.hidden = !other;
    volumeQuestion.textContent = other ? 'Ile zleceń robicie miesięcznie?' : 'Ile montaży robicie miesięcznie?';
    if (index !== steps.length - 1) return;
    const calendar = form.dataset.calendar === 'yes' && !skipCalendar({
      capacity: String(values.get('capacity') || ''),
      budget: String(values.get('budget') || ''),
    });
    nextLabel.textContent = calendar ? 'Wyślij i wybierz termin' : 'Wyślij zgłoszenie';
  }

  function showStep(step: number) {
    index = step;
    steps.forEach((element, i) => { element.hidden = i !== index; });
    progress.value = index + 1;
    counter.textContent = `${index + 1} z ${steps.length}`;
    back.hidden = index === 0;
    nextLabel.textContent = index === steps.length - 1 ? nextLabel.textContent : 'Dalej';
    updateForm();
    alert.textContent = '';
    const heading = steps[index].querySelector('h3')!;
    heading.focus({ preventScroll: true });
    const header = document.querySelector('header')?.getBoundingClientRect().height || 0;
    const top = heading.getBoundingClientRect().top + window.scrollY - header - 8;
    window.scrollTo({ top, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }

  function showErrors(errors: Record<string, string>, allSteps = false) {
    let first: HTMLInputElement | undefined;
    steps.forEach((step, i) => {
      if (!allSteps && i !== index) return;
      for (const input of step.querySelectorAll('input')) {
        const message = errors[input.name] || '';
        form.querySelector(`#${input.name}-error`)!.textContent = message;
        if (message) {
          input.setAttribute('aria-invalid', 'true');
          if (!first && !input.disabled) {
            first = input;
            if (i !== index) showStep(i);
          }
        } else {
          input.removeAttribute('aria-invalid');
        }
      }
    });
    first?.focus();
    return !!first;
  }

  function complete(calendar: string | null) {
    const result = document.getElementById(calendar ? 'calendar' : 'confirmation')!;
    if (calendar) result.querySelector('iframe')!.src = calendar;
    document.getElementById('instructions')!.hidden = true;
    form.hidden = true;
    form.reset();
    result.hidden = false;
    result.querySelector('h3')!.focus({ preventScroll: true });
    result.scrollIntoView({ block: 'start' });
  }

  form.addEventListener('input', event => {
    const input = event.target;
    if (!(input instanceof HTMLInputElement)) return;
    if (['serviceType', 'capacity', 'budget'].includes(input.name)) updateForm();
    if (input.hasAttribute('aria-invalid')) {
      form.querySelectorAll(`[name="${input.name}"]`).forEach(item => item.removeAttribute('aria-invalid'));
      form.querySelector(`#${input.name}-error`)!.textContent = '';
    }
  });
  back.addEventListener('click', () => showStep(index - 1));
  form.addEventListener('keydown', event => {
    if (event.key === 'Enter' && event.target instanceof HTMLInputElement && !event.isComposing) {
      event.preventDefault();
      if (!event.repeat && !next.disabled) form.requestSubmit(next);
    }
  });
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (next.disabled || form.hidden) return;
    const values = new FormData(form);
    const { data, errors } = validateLead({
      ...Object.fromEntries(values),
      consent: values.has('consent'),
    });
    const last = index === steps.length - 1;
    if (showErrors(errors, last)) return;
    if (!last) {
      showStep(index + 1);
      return;
    }

    alert.textContent = '';
    next.disabled = back.disabled = true;
    nextLabel.textContent = 'Wysyłanie…';
    form.setAttribute('aria-busy', 'true');
    steps[index].inert = true;
    try {
      const response = await fetch(form.action, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...tracking, ...data, pageUrl: location.href.split('#')[0], website: values.get('website'),
        }),
        signal: AbortSignal.timeout(20_000),
      });
      const result = await response.json();
      steps[index].inert = false;
      if (response.ok && result.ok === true) {
        complete(result.calendar);
      } else if (response.status === 422 && result.errors) {
        showErrors(result.errors, true);
      } else if (response.status === 503 && result.error === 'not_configured') {
        alert.textContent = 'Formularz nie jest jeszcze podłączony. Dane nie zostały wysłane. Spróbuj ponownie później.';
      } else if (response.status === 429) {
        alert.textContent = 'Zbyt wiele prób. Poczekaj minutę i spróbuj ponownie.';
      } else {
        throw new Error('delivery');
      }
    } catch {
      alert.textContent = 'Nie udało się potwierdzić wysyłki. Sprawdź połączenie i spróbuj ponownie.';
    } finally {
      steps[index].inert = false;
      form.removeAttribute('aria-busy');
      next.disabled = back.disabled = false;
      if (index === steps.length - 1) updateForm();
    }
  });
  updateForm();
  next.disabled = false;
}
