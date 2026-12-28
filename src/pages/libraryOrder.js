const prefix = /^\d+\.\s*/;
const rank = key => prefix.test(key) ? parseInt(key, 10) : Infinity;
export function libraryGroups(records) {
  const map = new Map();
  for (const row of records) {
    const key = row.fields.Category || '';
    if (!map.has(key)) map.set(key, {key, items:[]});
    map.get(key).items.push(row);
  }
  const groups = Array.from(map.values()).sort((a,b) => rank(a.key) - rank(b.key));
  // Preserve snapshot order for legacy rows without explicit positions.
  const position = new Map(records.map((row,i) => [row.id, Number(row.fields.displayOrder) || i + 1]));
  for (const group of groups) group.items.sort((a,b) => position.get(a.id) - position.get(b.id));
  return groups;
}

export function moveLibrary(groups, from, to) {
  if (!groups[to.g] || !groups[from.g]) return;
  const next = groups.map(group => ({...group, items:group.items.slice()}));
  const source = next[from.g].items;
  const destination = next[to.g].items;
  if (from.item) {
    const index = to.i ?? destination.length;
    if (!source[from.i] || index < 0 || index > destination.length ||
        (source === destination && (index === from.i || index === source.length))) return;
    destination.splice(index, 0, source.splice(from.i,1)[0]);
  } else {
    if (from.g === to.g) return;
    next.splice(to.g, 0, next.splice(from.g,1)[0]);
  }
  let order = 0;
  return next.flatMap(({key,items}, index) => {
    const Category = from.item ? key : (index + 1) + '. ' + (key.replace(prefix,'') || 'Uncategorized');
    return items.map(row => {
      order++;
      if (row.fields.displayOrder === order && (row.fields.Category || '') === Category) return row;
      return {...row, fields:{...row.fields, Category, displayOrder:order}};
    });
  });
}
