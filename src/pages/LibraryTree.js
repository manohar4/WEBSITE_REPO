import React, { useRef, useState } from 'react';
import { FiChevronDown, FiChevronRight, FiPlus } from 'react-icons/fi';
import { libraryGroups, moveLibrary } from './libraryOrder';
import './LibraryTree.css';

export default function LibraryTree({records, selected, choose, title, query, onMove, busy, onAdd, onRename, onRemove}) {
  const [closed, setClosed] = useState([]);
  const [drag, setDrag] = useState(null);
  const [over, setOver] = useState('');
  const focus = useRef(null);
  const groups = libraryGroups(records);
  React.useEffect(() => {
    const row = records.find(item => item.id === selected);
    if (row && !row.fields.ItemName) setClosed(keys => keys.filter(key => key !== (row.fields.Category || '')));
    // Only reveal a new selection, so users can still collapse its group.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selected]);
  const search = query.trim().toLowerCase();
  const locked = Boolean(search || busy);
  const reset = () => { setDrag(null); setOver(''); };

  function move(from, to, keyboard = false) {
    reset();
    if (locked) return;
    const result = moveLibrary(groups, from, to);
    if (!result) return;
    if (from.item) {
      setClosed(keys => keys.filter(key => key !== groups[to.g].key));
    } else {
      const renamed = new Map(result.map(row => [row.id, row.fields.Category]));
      setClosed(groups.filter(group => closed.includes(group.key))
        .map(group => renamed.get(group.items[0].id)));
    }
    onMove(result);
    if (keyboard) requestAnimationFrame(() => {
      const handles = focus.current?.querySelectorAll('[data-handle]');
      Array.from(handles || []).find(el => el.dataset.handle === from.id)?.focus();
    });
  }

  function handle(pos, label) {
    const hint = 'Use up or down to reorder' + (pos.item ? ', Shift plus up or down to move between categories' : '');
    return <button type="button" className="library-grip" aria-label={'Move ' + label}
      data-handle={pos.id} title={hint} disabled={locked}
      draggable={!locked} onDragStart={event => {
        event.dataTransfer.effectAllowed = 'move';
        event.dataTransfer.setData('text/plain', label);
        setDrag(pos);
      }} onDragEnd={reset} onKeyDown={event => {
        if (!['ArrowUp','ArrowDown'].includes(event.key)) return;
        event.preventDefault();
        const step = event.key === 'ArrowUp' ? -1 : 1;
        const to = pos.item && !event.shiftKey ? {g:pos.g, i:pos.i + step} : {g:pos.g + step};
        move(pos, to, true);
      }}>⠿</button>;
  }

  function target(pos) {
    const allowed = drag && !locked && (pos.item ? drag.item && drag.g === pos.g : drag.g !== pos.g);
    return {
      className: 'library-line' + (pos.item ? ' child' : ' parent') + (allowed && over === pos.id ? ' destination' : ''),
      onDragOver: event => {
        if (!allowed) return;
        event.preventDefault();
        setOver(pos.id);
      },
      onDragLeave: event => { if (!event.currentTarget.contains(event.relatedTarget)) setOver(''); },
      onDrop: event => { event.preventDefault(); if (allowed) move(drag, pos); }
    };
  }

  function actions(label, entries) {
    return <details className="library-menu">
      <summary aria-label={'Manage ' + label}>⋯</summary>
      <div className="library-menu-actions">
        {entries.map(([name, action]) => <button key={name} type="button" disabled={busy} onClick={event => {
          event.currentTarget.closest('details').open = false;
          action();
        }}>{name === 'Add item' && <FiPlus aria-hidden="true" />} {name}</button>)}
      </div>
    </details>;
  }

  const visible = groups.map((group,g) => {
    const label = group.key || 'Uncategorized';
    const children = group.items.map((row,i) => ({row,i})).filter(({row}) =>
      (label + ' ' + title(row)).toLowerCase().includes(search));
    if (!children.length) return null;
    const expanded = Boolean(search) || !closed.includes(group.key);
    const parent = {g, id:'group-' + group.items[0].id};
    return <div key={parent.id} className="library-group">
      <div {...target(parent)}>
        {handle(parent, label)}
        <button type="button" className="library-label" aria-expanded={expanded} disabled={Boolean(search)}
          onClick={() => setClosed(expanded ? [...closed,group.key] : closed.filter(k => k !== group.key))}>
          {expanded ? <FiChevronDown/> : <FiChevronRight/>}
          <span>{label}</span><small>{children.length}</small>
        </button>
        {actions(label, [
          ['Add item', () => onAdd(group.key)],
          ['Rename category', () => onRename(group.key)],
          ['Delete category', () => onRemove(group.items, label + ' and its ' + group.items.length + ' items')],
        ])}
      </div>
      {expanded && children.map(({row,i}) => {
        const pos = {g,i,id:row.id,item:true};
        return <div key={row.id} {...target(pos)}>
          {handle(pos,title(row))}
          <button type="button" aria-current={selected === row.id ? 'true' : undefined}
            className={selected === row.id ? 'active' : ''} title={title(row)}
            onClick={() => choose(row)}>{title(row)}</button>
          {actions(title(row), [['Delete item', () => onRemove([row], title(row))]])}
        </div>;
      })}
    </div>;
  }).filter(Boolean);
  return <div ref={focus} className="admin-records library-tree">
    {visible.length ? visible : 'No matching resources'}
  </div>;
}
