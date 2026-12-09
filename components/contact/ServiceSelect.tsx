'use client';

import { useEffect, useId, useRef, useState, useSyncExternalStore } from 'react';
import { CheckIcon, ChevronIcon, ServiceIcon } from '@/components/ui/Icons';
import type { Option } from '@/lib/enquiry/options';

/**
 * "What can we build for you?" as a styled pop-up list with icons. It follows the WAI-ARIA
 * select-only combobox pattern: arrow keys, Home/End, Enter or Space to choose, Escape to close,
 * and type a letter to jump. The server renders a native <select>, which this replaces once
 * JavaScript runs, so the form still works without it. The choice is sent as a hidden input.
 */
const noop = () => () => {};

export function ServiceSelect({
  id,
  name,
  label,
  options,
  defaultValue,
  invalid,
}: {
  id: string;
  name: string;
  label: string;
  options: Option[];
  defaultValue?: string;
  invalid?: boolean;
}) {
  // False on the server and during hydration, true in the browser: the native select comes first.
  const ready = useSyncExternalStore(
    noop,
    () => true,
    () => false,
  );
  const [value, setValue] = useState(defaultValue ?? options[0]?.value ?? '');
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const [up, setUp] = useState(false);
  const listId = useId();
  const labelId = `${id}-label`;
  const wrap = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const typed = useRef({ text: '', at: 0 });

  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => {
      if (!wrap.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', away);
    return () => document.removeEventListener('pointerdown', away);
  }, [open]);

  const index = Math.max(
    0,
    options.findIndex((o) => o.value === value),
  );
  const current = options[index];

  if (!ready)
    return (
      <div className="field field--float field--select">
        <select
          id={id}
          name={name}
          className="field__control"
          defaultValue={value}
          aria-invalid={invalid || undefined}
        >
          {options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        <label className="field__label" htmlFor={id}>
          {label}
        </label>
      </div>
    );

  const show = () => {
    // Open upwards when there isn't room for the list below the field.
    const r = button.current?.getBoundingClientRect();
    setUp(!!r && window.innerHeight - r.bottom < 380 && r.top > window.innerHeight - r.bottom);
    setActive(index);
    setOpen(true);
  };
  const choose = (i: number) => {
    const o = options[i];
    if (o) setValue(o.value);
    setOpen(false);
    button.current?.focus();
  };
  const onKey = (e: React.KeyboardEvent) => {
    const last = options.length - 1;
    const move = (i: number) => {
      e.preventDefault();
      if (!open) show();
      setActive(Math.min(last, Math.max(0, i)));
    };
    if (e.key === 'ArrowDown') return move(open ? active + 1 : index);
    if (e.key === 'ArrowUp') return move(open ? active - 1 : index);
    if (e.key === 'Home') return move(0);
    if (e.key === 'End') return move(last);
    if (e.key === 'Escape' && open) {
      e.preventDefault();
      return setOpen(false);
    }
    if ((e.key === 'Enter' || e.key === ' ') && open) {
      e.preventDefault();
      return choose(active);
    }
    if (e.key === 'Tab' && open) return choose(active);
    if (e.key.length === 1 && /\S/.test(e.key)) {
      const now = Date.now();
      typed.current.text = (now - typed.current.at > 700 ? '' : typed.current.text) + e.key;
      typed.current.at = now;
      const t = typed.current.text.toLowerCase();
      const i = options.findIndex((o) => o.label.toLowerCase().startsWith(t));
      if (i >= 0) {
        e.preventDefault();
        if (open) setActive(i);
        else setValue(options[i]!.value);
      }
    }
  };

  return (
    <div
      className="field field--float field--select is-filled"
      ref={wrap}
      data-open={open || undefined}
      data-up={up || undefined}
    >
      <input type="hidden" name={name} value={value} />
      <button
        type="button"
        id={id}
        ref={button}
        className="field__control sel__button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-labelledby={`${labelId} ${id}`}
        aria-activedescendant={open ? `${listId}-${active}` : undefined}
        aria-invalid={invalid || undefined}
        onClick={() => (open ? setOpen(false) : show())}
        onKeyDown={onKey}
      >
        {current?.icon ? (
          <span className="sel__icon" aria-hidden="true">
            <ServiceIcon name={current.icon} />
          </span>
        ) : null}
        <span className="sel__value">{current?.label}</span>
        <span className="sel__chev" aria-hidden="true">
          <ChevronIcon />
        </span>
      </button>
      <span className="field__label" id={labelId}>
        {label}
      </span>
      <ul className="sel__list" id={listId} role="listbox" aria-labelledby={labelId} hidden={!open}>
        {options.map((o, i) => (
          <li
            key={o.value}
            id={`${listId}-${i}`}
            role="option"
            aria-selected={o.value === value}
            className={`sel__option${i === active ? ' is-active' : ''}`}
            style={{ '--i': i } as React.CSSProperties}
            onPointerMove={() => setActive(i)}
            onClick={() => choose(i)}
          >
            <span className="sel__icon" aria-hidden="true">
              {o.icon ? <ServiceIcon name={o.icon} /> : null}
            </span>
            <span className="sel__text">
              <b>{o.label}</b>
              {o.hint && o.hint !== o.label ? <small>{o.hint}</small> : null}
            </span>
            {o.value === value ? (
              <span className="sel__check" aria-hidden="true">
                <CheckIcon />
              </span>
            ) : null}
          </li>
        ))}
      </ul>
    </div>
  );
}
