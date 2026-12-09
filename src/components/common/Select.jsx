import {
  Children,
  Fragment,
  isValidElement,
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import { Check, ChevronDown, Search } from "lucide-react";
import "./Select.css";

/*
  Themed dropdown that replaces the browser's native <select>.

  Drop-in: write it exactly like a native select —
    <Select value={v} onChange={e => set(e.target.value)} aria-label="…">
      <option value="a">A</option>
      <optgroup label="Group"><option value="b">B</option></optgroup>
    </Select>

  Keyboard: Enter / Space / ↓ open, ↑ ↓ Home End move, type to jump,
  Enter selects, Esc / Tab close. Long lists get a search box.
*/

const textOf = node => {
  if (node == null || typeof node === "boolean") return "";
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(textOf).join("");
  if (isValidElement(node)) return textOf(node.props.children);
  return "";
};

function collect(children, group = null, out = []) {
  Children.forEach(children, child => {
    if (!isValidElement(child)) return;
    if (child.type === Fragment) {
      collect(child.props.children, group, out);
    } else if (child.type === "optgroup") {
      collect(child.props.children, child.props.label, out);
    } else if (child.type === "option") {
      const label = textOf(child.props.children).replace(/\s+/g, " ").trim();
      out.push({
        value: String(child.props.value ?? label),
        label,
        disabled: Boolean(child.props.disabled),
        group,
      });
    }
  });
  return out;
}

export default function Select({
  value,
  defaultValue,
  onChange,
  children,
  options: optionsProp,
  className = "",
  id,
  name,
  disabled = false,
  searchable,
  placeholder = "Select…",
  size = "md",
  title,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledby,
}) {
  const options = useMemo(
    () => optionsProp?.map(o => ({ ...o, value: String(o.value) })) || collect(children),
    [children, optionsProp]
  );

  const [inner, setInner] = useState(defaultValue ?? options[0]?.value);
  const current = String(value ?? inner ?? "");
  const selected = options.find(o => o.value === current);

  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const [pos, setPos] = useState(null);

  const autoId = useId();
  const triggerId = id || `nf-select-${autoId}`;
  const listId = `${triggerId}-list`;

  const triggerRef = useRef(null);
  const popRef = useRef(null);
  const listRef = useRef(null);
  const searchRef = useRef(null);
  const typeahead = useRef({ text: "", at: 0 });

  const showSearch = searchable ?? options.length > 9;

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q
      ? options.filter(o => `${o.label} ${o.group || ""}`.toLowerCase().includes(q))
      : options;
  }, [options, query]);

  const place = useCallback(() => {
    const el = triggerRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const width = Math.max(r.width, 200);
    const below = window.innerHeight - r.bottom;
    const height = Math.min(340, (showSearch ? 52 : 0) + options.length * 38 + 16);
    const up = below < height + 12 && r.top > below;
    setPos({
      left: Math.min(r.left, window.innerWidth - width - 8),
      width,
      top: up ? undefined : r.bottom + 6,
      bottom: up ? window.innerHeight - r.top + 6 : undefined,
      maxHeight: Math.max(160, (up ? r.top : below) - 18),
    });
  }, [options.length, showSearch]);

  const openMenu = () => {
    if (disabled) return;
    const i = visible.findIndex(o => o.value === current);
    setActive(i < 0 ? 0 : i);
    place();
    setOpen(true);
  };

  const close = (focusTrigger = true) => {
    setOpen(false);
    setQuery("");
    if (focusTrigger) triggerRef.current?.focus();
  };

  const choose = opt => {
    if (!opt || opt.disabled) return;
    if (value === undefined) setInner(opt.value);
    onChange?.({
      target: { value: opt.value, name, id: triggerId },
      currentTarget: { value: opt.value, name },
    });
    close();
  };

  useLayoutEffect(() => {
    if (!open) return undefined;
    place();
    const onMove = () => place();
    window.addEventListener("resize", onMove);
    window.addEventListener("scroll", onMove, true);
    return () => {
      window.removeEventListener("resize", onMove);
      window.removeEventListener("scroll", onMove, true);
    };
  }, [open, place]);

  useEffect(() => {
    if (!open) return undefined;
    const onDown = e => {
      if (popRef.current?.contains(e.target) || triggerRef.current?.contains(e.target)) return;
      close(false);
    };
    document.addEventListener("mousedown", onDown);
    if (showSearch) setTimeout(() => searchRef.current?.focus(), 0);
    else setTimeout(() => listRef.current?.focus(), 0);
    return () => document.removeEventListener("mousedown", onDown);
  }, [open, showSearch]);

  useEffect(() => {
    if (!open) return;
    listRef.current
      ?.querySelector(`[data-index="${active}"]`)
      ?.scrollIntoView({ block: "nearest" });
  }, [active, open]);

  const move = delta => {
    if (!visible.length) return;
    let i = active;
    for (let n = 0; n < visible.length; n += 1) {
      i = (i + delta + visible.length) % visible.length;
      if (!visible[i].disabled) break;
    }
    setActive(i);
  };

  const onListKey = e => {
    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        move(1);
        break;
      case "ArrowUp":
        e.preventDefault();
        move(-1);
        break;
      case "Home":
        e.preventDefault();
        setActive(0);
        break;
      case "End":
        e.preventDefault();
        setActive(visible.length - 1);
        break;
      case "Enter":
        e.preventDefault();
        choose(visible[active]);
        break;
      case " ":
        if (!showSearch || e.target !== searchRef.current) {
          e.preventDefault();
          choose(visible[active]);
        }
        break;
      case "Escape":
        e.preventDefault();
        close();
        break;
      case "Tab":
        close(false);
        break;
      default:
        if (!showSearch && e.key.length === 1) {
          const now = Date.now();
          const t = typeahead.current;
          t.text = now - t.at < 700 ? t.text + e.key.toLowerCase() : e.key.toLowerCase();
          t.at = now;
          const i = visible.findIndex(o => o.label.toLowerCase().startsWith(t.text));
          if (i >= 0) setActive(i);
        }
    }
  };

  const onTriggerKey = e => {
    if (["ArrowDown", "ArrowUp", "Enter", " "].includes(e.key)) {
      e.preventDefault();
      openMenu();
    }
  };

  let lastGroup = null;

  return (
    <>
      <button
        ref={triggerRef}
        id={triggerId}
        type="button"
        className={`nf-select nf-select-${size} ${open ? "is-open" : ""} ${className}`}
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledby}
        title={title}
        disabled={disabled}
        onClick={() => (open ? close() : openMenu())}
        onKeyDown={onTriggerKey}
      >
        <span className={`nf-select-value ${selected ? "" : "is-placeholder"}`}>
          {selected?.label ?? placeholder}
        </span>
        <ChevronDown size={16} className="nf-select-chevron" aria-hidden="true" />
      </button>

      {name && <input type="hidden" name={name} value={current} />}

      {open &&
        pos &&
        createPortal(
          <div
            ref={popRef}
            className="nf-select-pop"
            style={{
              left: pos.left,
              width: pos.width,
              top: pos.top,
              bottom: pos.bottom,
              maxHeight: pos.maxHeight,
            }}
          >
            {showSearch && (
              <div className="nf-select-search">
                <Search size={14} aria-hidden="true" />
                <input
                  ref={searchRef}
                  value={query}
                  onChange={e => {
                    setQuery(e.target.value);
                    setActive(0);
                  }}
                  onKeyDown={onListKey}
                  placeholder="Search…"
                  aria-label="Search options"
                  aria-controls={listId}
                  aria-activedescendant={visible[active] ? `${listId}-${active}` : undefined}
                />
              </div>
            )}

            <ul
              ref={listRef}
              id={listId}
              role="listbox"
              tabIndex={-1}
              className="nf-select-list"
              aria-labelledby={triggerId}
              aria-activedescendant={visible[active] ? `${listId}-${active}` : undefined}
              onKeyDown={onListKey}
            >
              {visible.length === 0 && <li className="nf-select-empty">No matches</li>}

              {visible.map((o, i) => {
                const header =
                  o.group && o.group !== lastGroup ? (
                    <li key={`g-${o.group}`} className="nf-select-group" role="presentation">
                      {o.group}
                    </li>
                  ) : null;
                lastGroup = o.group;
                return (
                  <Fragment key={`${o.group || ""}-${o.value}`}>
                    {header}
                    <li
                      id={`${listId}-${i}`}
                      data-index={i}
                      role="option"
                      aria-selected={o.value === current}
                      aria-disabled={o.disabled || undefined}
                      className={`nf-select-option ${i === active ? "is-active" : ""} ${
                        o.value === current ? "is-selected" : ""
                      } ${o.disabled ? "is-disabled" : ""} ${o.group ? "in-group" : ""}`}
                      onMouseEnter={() => setActive(i)}
                      onMouseDown={e => e.preventDefault()}
                      onClick={() => choose(o)}
                    >
                      <span>{o.label}</span>
                      {o.value === current && <Check size={15} aria-hidden="true" />}
                    </li>
                  </Fragment>
                );
              })}
            </ul>
          </div>,
          document.body
        )}
    </>
  );
}
