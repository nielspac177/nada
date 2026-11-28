// Words and bars drawn over the game, as ordinary page elements.

import { stats, type Game } from './sim/game';
import { QUOTES, type Quote } from './sim/quotes';

const el = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;

export interface Hud {
  update(g: Game): void;
  toast(text: string, seconds?: number): void;
  say(quote: Quote | null, seconds?: number): void;
  number(x: number, y: number, text: string): void;
  flash(): void;
  setNight(on: boolean): void;
  setVision(on: boolean): void;
  onBegin(fn: () => void): void;
  setResume(cleared: number, startAgain: () => void): void;
  ending(g: Game): void;
  fail(message: string): void;
}

export function createHud(): Hud {
  const root = el('hud'), health = el('health'), spirit = el('spirit'), relics = el('relics');
  const prompt = el('prompt'), toastEl = el('toast'), quoteEl = el('quote'), numbers = el('numbers');
  const works = el('works');
  let toastUntil = 0, quoteUntil = 0, lastRelics = '';

  const rule = QUOTES.word;
  el('rule').textContent = `“${rule.text}”`;
  el('rule-source').textContent = rule.source;

  const showQuote = (q: Quote) => {
    quoteEl.replaceChildren();
    const text = document.createElement('p'); text.textContent = `“${q.text}”`;
    const src = document.createElement('cite'); src.textContent = `${q.who}, ${q.source}`;
    quoteEl.append(text, src);
    quoteEl.classList.add('show');
  };

  return {
    update(g) {
      const st = stats(g), now = performance.now();
      health.style.width = `${Math.max(0, (g.player.hp / st.maxHp) * 100)}%`;
      spirit.style.width = `${g.player.spirit}%`;
      const key = g.relics.map((r) => r.id).join(',');
      if (key !== lastRelics) {
        lastRelics = key;
        relics.replaceChildren();
        if (g.relics.length) {
          const head = document.createElement('div');
          head.className = 'cords';
          head.textContent = st.cords === 1 ? '1 cord' : `${st.cords} cords`;
          relics.append(head);
        }
        for (const r of g.relics) {
          const row = document.createElement('div');
          row.className = r.family;
          row.textContent = `${r.name} · ${r.affixes.map((a) => a.label).join(', ')}`;
          relics.append(row);
        }
      }
      const tending = g.player.tending > 0 ? ' …' : '';
      prompt.textContent = g.prompt + tending;
      const counting = g.cleared === 2 && !g.countGiven && g.works > 0;
      works.textContent = counting ? `Good works: ${g.works}` : '';
      prompt.classList.toggle('show', !!g.prompt);
      if (now > toastUntil) toastEl.classList.remove('show');
      if (now > quoteUntil) quoteEl.classList.remove('show');
    },
    toast(text, seconds = 4) {
      toastEl.textContent = text;
      toastEl.classList.add('show');
      toastUntil = performance.now() + seconds * 1000;
    },
    say(quote, seconds = 12) {
      if (!quote) { quoteUntil = 0; quoteEl.classList.remove('show'); return; }
      showQuote(quote);
      quoteUntil = performance.now() + seconds * 1000;
    },
    number(x, y, text) {
      const n = document.createElement('span');
      n.textContent = text;
      n.style.left = `${x}px`; n.style.top = `${y}px`;
      numbers.append(n);
      setTimeout(() => n.remove(), 700);
    },
    flash() {
      root.classList.remove('hurt');
      void root.offsetWidth;
      root.classList.add('hurt');
    },
    setNight(on) { root.classList.toggle('night', on); },
    setVision(on) { root.classList.toggle('vision', on); },
    setResume(cleared, startAgain) {
      if (cleared <= 0) return;
      el('begin').textContent = 'Continue';
      const again = el('again');
      again.hidden = false;
      again.addEventListener('click', startAgain);
    },
    onBegin(fn) {
      el('begin').addEventListener('click', () => { el('title').classList.add('gone'); fn(); });
    },
    ending(g) {
      const q = QUOTES.dawn;
      el('end-quote').textContent = `“${q.text}”`;
      el('end-source').textContent = `${q.who}, ${q.source}`;
      const times = g.brother.tended === 1 ? 'once' : `${g.brother.tended} times`;
      el('end-record').textContent = `You sat with your brother ${times}. The game kept no other record.`;
      el('ending').classList.add('show');
      root.style.opacity = '0';
    },
    fail(message) {
      el('title').classList.add('gone');
      el('end-quote').textContent = message;
      el('ending').classList.add('show');
    },
  };
}
