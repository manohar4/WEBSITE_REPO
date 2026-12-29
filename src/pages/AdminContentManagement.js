import React, { useEffect, useRef, useState } from 'react';
import { FiHome, FiBriefcase, FiBookOpen, FiUser, FiImage, FiMessageSquare, FiGrid, FiTool, FiHeart, FiPlus, FiLink, FiType, FiChevronDown, FiExternalLink, FiLogOut } from 'react-icons/fi';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import snapshot from '../data/portfolio-snapshot.json';
import darkHeroBackground from '../assets/heroBG2.jpg';
import lightHeroBackground from '../assets/homeBGLight.png';
import { defaultHeroCarouselImages } from '../components/heroCarouselAssets';
import { createSupabaseSource, usesSupabase } from '../helper/portfolioSource';
import { readPageContent, savePageContent } from '../helper/pageContent';
import {
  checkPublishingSetup, getAdminSession, getFreshAdminSession, isAdminSessionExpired, removePortfolioRecord, savePortfolioRecord, saveSitePage,
  finishGitHubOAuth, signInAdmin, signOutAdmin, startGitHubOAuth, supabaseAdminConfigured, publishAssets, readSitePage,
} from '../helper/supabaseAdmin';
import './AdminContentManagement.css';
import LibraryTree from './LibraryTree';
import { defaultExperienceYears, getExperience } from '../data/aboutExperience';

const draftKey = 'portfolio-content-draft-v1';
const sections = [
  { name: 'Home', page: 'home' },
  { name: 'Projects', table: 'Projects List' },
  { name: 'Writings', table: 'Writing List' },
  { name: 'About Me', page: 'about' },
  { name: 'Sketches', table: 'All-Attachments', category: 'sketches' },
  { name: 'Endorsements', table: 'All-Attachments', category: 'Testimonials' },
  { name: 'Design Library', table: 'DesignLibraryData' },
  { name: 'Tools', table: 'Tools' },
  { name: 'Little Things', table: 'Little Details' },
];
const sectionIcons = {
  Home: FiHome, Projects: FiBriefcase, Writings: FiBookOpen, 'About Me': FiUser,
  Sketches: FiImage, Endorsements: FiMessageSquare, 'Design Library': FiGrid, Tools: FiTool, 'Little Things': FiHeart,
};
const pageFields = {
  home: [
    ['eyebrow', 'Designer label'], ['heading', 'Hero headline'],
    ['contactLabel', 'Contact button'], ['sayHiLabel', 'Say Hi button'],
    ['carouselImages', 'Homepage carousel images', 'images'],
    ['darkBackground', 'Dark background', 'image'], ['lightBackground', 'Light background', 'image'],
  ],
  about: [
    ['intro', 'Introduction'], ['bio', 'Experience paragraph'],
    ['avatar', 'Profile image', 'image'], ['location', 'Location label'], ['map', 'Map image', 'image'],
  ],
};
const recordFields = {
  'Projects List': [
    ['project_Name', 'Project title'], ['projectGroupName', 'Project category'],
    ['Project_Duraction', 'Duration'], ['Project_Tags', 'Tags'],
    ['selectedWork', 'Selected work', 'check'], ['Project_Image', 'Card image', 'images'],
    ['CoverPic', 'Cover image', 'images'], ['mediaFiles', 'Project media', 'images'],
  ],
  'Writing List': [
    ['WritingTitle', 'Title'], ['writingGroupName', 'Category'], ['emoji', 'Emoji'],
    ['writerName', 'Author'], ['writerDesignation', 'Author role'], ['writerHandle', 'Author handle'],
    ['date', 'Date'], ['readTime', 'Reading time'], ['writerAvatar', 'Author image', 'images'],
    ['mediaFiles', 'Article media', 'images'],
  ],
  DesignLibraryData: [['ItemName', 'Name'], ['Category', 'Category'], ['Description', 'Description'],
    ['Link', 'Website'], ['Favourite', 'Badge'], ['Attachments', 'Image', 'images']],
  Tools: [['ToolName', 'Tool name'], ['Level', 'Level'], ['ToolLogo', 'Logo', 'images']],
  'Little Details': [['Name', 'Title'], ['Description', 'Description'], ['Courtesy', 'Credit'],
    ['CreatedDate', 'Date'], ['Attachments', 'Media', 'images']],
  'All-Attachments': [['Attachments', 'Images', 'images']],
};
const defaults = {
  home: { eyebrow: 'A Digital Designer', heading: 'Crafting Meaningful Experiences & Creating Seamless Interactions',
    contactLabel: 'Get In Touch', sayHiLabel: 'Say Hi',
    carouselImages: defaultHeroCarouselImages,
    darkBackground: darkHeroBackground, lightBackground: lightHeroBackground },
  about: { intro: "Hey, I'm Manohar. I'm a UX and Interface designer based out of Bangalore, India.",
    bio: "With six years of experience in the field, I've honed my skills in designing enterprise products, leading design teams, and building B2B applications on SAP. My expertise extends to a variety of industries, including manufacturing, ecommerce, and more.",
    location: 'Visakhapatnam, India' },
};
const titleOf = row => row.fields.project_Name || row.fields.WritingTitle || row.fields.ItemName ||
  row.fields.ToolName || row.fields.Name || row.fields.Attachments?.[0]?.filename || row.fields.Category || 'Untitled';
const compareRowsForSite = (table, a, b) => {
  const aOrder = Number(a.fields.displayOrder);
  const bOrder = Number(b.fields.displayOrder);
  if (Number.isFinite(aOrder) && Number.isFinite(bOrder)) return aOrder - bOrder;
  const sortField = { 'Projects List': 'project_Id', 'Writing List': 'writing_ID', Tools: 'orderID', 'All-Attachments': 'project_Id' }[table];
  if (sortField) return String(a.fields[sortField] ?? '').localeCompare(String(b.fields[sortField] ?? ''), undefined, { numeric: true });
  if (table === 'Little Details') return String(a.fields.Name ?? '').localeCompare(String(b.fields.Name ?? ''));
  if (table === 'DesignLibraryData') {
    const categoryOrder = value => Number.parseFloat(String(value || '').split('. ')[0]) || 0;
    return categoryOrder(a.fields.Category) - categoryOrder(b.fields.Category);
  }
  return 0;
};
function readRows() {
  try {
    const data = JSON.parse(localStorage.getItem(draftKey));
    if (Array.isArray(data) && data.every(row => row && row.id && row.table_name && row.fields)) return data;
  } catch (_) { /* Use the bundled content. */ }
  return null;
}
function AddButton({ label, onClick, disabled, icon: ContextIcon }) {
  return <button type="button" className="admin-add-icon" aria-label={label} title={label}
    onClick={onClick} disabled={disabled}>
    <FiPlus aria-hidden="true" />
    {ContextIcon && <ContextIcon aria-hidden="true" />}
  </button>;
}
function ImageUrlField({ value, onChange, label, initiallyOpen = false }) {
  const [open, setOpen] = useState(initiallyOpen);
  return <details className="admin-image-url" open={open} onToggle={event => setOpen(event.currentTarget.open)}>
    <summary title="Edit image URL" aria-label={label}>
      <FiLink aria-hidden="true" />
    </summary>
    <input aria-label={label} placeholder="Paste image URL" value={value?.startsWith('data:') ? '' : value || ''}
      onChange={event => onChange(event.target.value)} />
  </details>;
}

function pastedImageFiles(event) {
  // Leave text inputs and URL fields to the browser's regular paste behavior.
  if (event.defaultPrevented || event.target.closest('input, textarea, [contenteditable="true"]')) return [];
  const data = event.clipboardData;
  if (!data) return [];
  const files = Array.from(data.files || []).filter(file => file.type.startsWith('image/'));
  if (files.length) return files;
  return Array.from(data.items || [])
    .filter(item => item.kind === 'file' && item.type.startsWith('image/'))
    .map(item => item.getAsFile()).filter(Boolean);
}

function readImageFiles(files) {
  return Promise.all(files.map(file => new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve({ url: reader.result, filename: file.name || 'Pasted image' });
    reader.onerror = reject;
    reader.readAsDataURL(file);
  })));
}

function useImageReader(onRead) {
  const latest = useRef(onRead);
  latest.current = onRead;
  const queue = useRef(Promise.resolve());
  const active = useRef(false);
  const [feedback, setFeedback] = useState('');
  useEffect(() => {
    active.current = true;
    return () => { active.current = false; };
  }, []);

  function read(files, index, pasted = false) {
    if (!files.length) return;
    queue.current = queue.current.then(async () => {
      if (!active.current) return;
      try {
        const images = await readImageFiles(files);
        if (!active.current) return;
        latest.current(images, index);
        setFeedback(pasted ? (images.length === 1 ? 'Image pasted into draft.' : images.length + ' images pasted into draft.') : '');
      } catch (_) {
        if (active.current) setFeedback('Could not read the image. Try copying it again or uploading the file.');
      }
    });
  }

  return { read, feedback };
}

function focusImageRegion(event) {
  if (!event.target.closest('button, input, label, summary, a, textarea')) event.currentTarget.focus();
}

function ImageEditor({ value = [], onChange, single = false }) {
  const images = Array.isArray(value) ? value : [];
  const dragIndex = useRef(null);
  const [dropIndex, setDropIndex] = useState(null);
  const sortable = !single && images.length > 1;

  function move(from, to) {
    if (from === null || from === to || !images[from] || !images[to]) return;
    const next = [...images];
    const [image] = next.splice(from, 1);
    next.splice(to, 0, image);
    onChange(next);
  }

  function finishDrag() {
    dragIndex.current = null;
    setDropIndex(null);
  }

  const replace = (index, url, filename) => {
    const next = [...images];
    next[index] = { ...next[index], url, filename: filename || next[index]?.filename || 'Image' };
    onChange(next);
  };
  const { read, feedback } = useImageReader((loaded, index) => {
    if (index != null && index < images.length) replace(index, loaded[0].url, loaded[0].filename);
    else onChange(single ? loaded.slice(0, 1) : [...images, ...loaded]);
  });

  function upload(event, index) {
    read(Array.from(event.target.files || []), index < images.length ? index : null);
    event.target.value = '';
  }

  return <div className="admin-image-paste-region" role="group" tabIndex={0}
    aria-label="Images. Paste with Control V or Command V" onClick={focusImageRegion}
    onPaste={event => {
      const files = pastedImageFiles(event);
      if (!files.length) return;
      event.preventDefault();
      read(single ? files.slice(0, 1) : files, null, true);
    }}>
    <div className="admin-images">
    {images.map((image, index) => <article key={index}
      className={`admin-media-tile${dropIndex === index ? ' admin-media-drop-target' : ''}`}
      onDragOver={event => {
        if (dragIndex.current === null) return;
        event.preventDefault();
        event.dataTransfer.dropEffect = 'move';
        setDropIndex(dragIndex.current === index ? null : index);
      }}
      onDragLeave={event => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          setDropIndex(previous => previous === index ? null : previous);
        }
      }}
      onDrop={event => {
        if (dragIndex.current === null) return;
        event.preventDefault();
        move(dragIndex.current, index);
        finishDrag();
      }}>
      <div className={`admin-media-preview${sortable ? ' admin-media-draggable' : ''}`}
        draggable={sortable}
        title={sortable ? 'Drag to reorder' : undefined}
        onDragStart={event => {
          if (!sortable) return;
          dragIndex.current = index;
          event.dataTransfer.effectAllowed = 'move';
          event.dataTransfer.setData('text/plain', String(index));
        }}
        onDragEnd={finishDrag}>
        {image?.url ? <img draggable={false} src={image.url} alt={image.filename || `Content image ${index + 1}`} /> : <span>No preview</span>}
        {sortable && <span className="admin-media-grip" aria-hidden="true">⠿</span>}
        <button type="button" className="admin-media-delete" aria-label={`Delete image ${index + 1}`}
          onClick={() => onChange(images.filter((_, i) => i !== index))}>×</button>
      </div>
      <div className="admin-media-tools">
        <label className="admin-upload">Replace<input type="file" accept="image/*" onChange={event => upload(event, index)} /></label>
        {!single && <div className="admin-media-order">
          <button type="button" aria-label="Move image left" disabled={index === 0}
            onClick={() => move(index, index - 1)}>←</button>
          <button type="button" aria-label="Move image right" disabled={index === images.length - 1}
            onClick={() => move(index, index + 1)}>→</button>
        </div>}
      </div>
      <ImageUrlField label={`Edit image ${index + 1} URL`} value={image?.url}
        onChange={url => replace(index, url)} initiallyOpen={!image?.url} />
    </article>)}
    {(!single || !images.length) && <div className="admin-media-add">
      <label className="admin-upload admin-media-add-upload" title="Upload an image">
        <FiPlus className="admin-upload-plus" aria-hidden="true" />
        <input aria-label="Upload an image" type="file" accept="image/*" multiple={!single} onChange={event => upload(event, images.length)} /></label>
      <AddButton label="Add image URL" icon={FiLink} onClick={() => replace(images.length, '')} />
    </div>}
    </div>
    <p className="admin-paste-hint" role="status">{feedback || 'Paste an image with Ctrl+V or ⌘V'}</p>
  </div>;
}
function PageImage({ value, onChange }) {
  const { read, feedback } = useImageReader(([image]) => onChange(image.url));
  function upload(event) {
    read(Array.from(event.target.files || []).slice(0, 1));
    event.target.value = '';
  }
  return <div className="admin-page-image admin-image-paste-region" role="group" tabIndex={0}
    aria-label="Image. Paste with Control V or Command V" onClick={focusImageRegion}
    onPaste={event => {
      const files = pastedImageFiles(event);
      if (!files.length) return;
      event.preventDefault();
      read(files.slice(0, 1), null, true);
    }}>
    <div className="admin-media-tile admin-media-single">
      <div className="admin-media-preview">{value ? <img src={value} alt="Content preview" /> : <span>No image selected</span>}
        {value && <button type="button" className="admin-media-delete" aria-label="Delete image" onClick={() => onChange('')}>×</button>}
      </div>
      <label className="admin-upload">{value ? 'Replace image' : 'Upload image'}<input type="file" accept="image/*" onChange={upload} /></label>
      <ImageUrlField label="Edit image URL" value={value} onChange={onChange} />
    </div>
    <p className="admin-paste-hint" role="status">{feedback || 'Paste with Ctrl+V or ⌘V'}</p>
  </div>;
}

function ExperienceEditor({ content, setFields, busy }) {
  const entries = getExperience(content);
  const updateEntries = update => setFields(previous => ({
    ...previous,
    experience: update(getExperience({ ...content, ...previous })),
  }));
  const updateEntry = (id, key, value) => updateEntries(rows =>
    rows.map(entry => entry.id === id ? { ...entry, [key]: value } : entry));
  const moveEntry = (id, direction) => updateEntries(rows => {
    const index = rows.findIndex(entry => entry.id === id);
    const destination = index + direction;
    if (index < 0 || destination < 0 || destination >= rows.length) return rows;
    const next = [...rows];
    const [entry] = next.splice(index, 1);
    next.splice(destination, 0, entry);
    return next;
  });

  return <fieldset className="admin-experience" disabled={busy}>
    <label className="admin-label">Years label
      <input value={content.experienceYears ?? defaultExperienceYears}
        onChange={event => setFields(previous => ({ ...previous, experienceYears: event.target.value }))} />
    </label>
    <div className="admin-blocks">
      {entries.map((entry, index) => <details key={entry.id}>
        <summary>{entry.company || 'New experience'}{entry.role && ' · ' + entry.role}</summary>
        {[
          ['company', 'Company and location'], ['role', 'Role'],
          ['period', 'Dates'], ['website', 'Company website'],
        ].map(([key, label]) => <label key={key}>{label}
          <input value={entry[key] || ''} onChange={event => updateEntry(entry.id, key, event.target.value)} />
        </label>)}
        <div className="admin-field">
          <span className="admin-label">Company logo</span>
          <PageImage value={entry.logo} onChange={value => updateEntry(entry.id, 'logo', value)} />
        </div>
        <div className="admin-actions">
          <button type="button" disabled={index === 0} onClick={() => moveEntry(entry.id, -1)}>Move up</button>
          <button type="button" disabled={index === entries.length - 1} onClick={() => moveEntry(entry.id, 1)}>Move down</button>
          <button type="button" onClick={() => {
            if (window.confirm('Remove this experience from the draft?')) {
              updateEntries(rows => rows.filter(row => row.id !== entry.id));
            }
          }}>Remove</button>
        </div>
      </details>)}
    </div>
    <AddButton label="Add experience" disabled={busy} onClick={() => {
      const entry = { id: crypto.randomUUID(), company: '', role: '', period: '', website: '', logo: '' };
      updateEntries(rows => [...rows, entry]);
    }} />
  </fieldset>;
}

const pageDraftKey = 'portfolio-admin-page-drafts-v1';

function readPageDrafts() {
  try { return JSON.parse(localStorage.getItem(pageDraftKey)) || {}; }
  catch (_) { return {}; }
}

function comparable(value) {
  return JSON.stringify(value, (_, item) => {
    if (!item || Array.isArray(item) || typeof item !== 'object') return item;
    return Object.fromEntries(Object.keys(item).sort().map(key => [key, item[key]]));
  });
}

function belongsToSection(row, section) {
  return Boolean(section.table && row.table_name === section.table &&
    (!section.category || row.fields.Category === section.category));
}

function sameContent(a, b) {
  return comparable(a) === comparable(b);
}

export default function AdminContentManagement() {
  const [rows, setRows] = useState(() => readRows() || snapshot);
  const [savedRows, setSavedRows] = useState(rows);
  const [liveRows, setLiveRows] = useState(null);
  const [pageContent, setPageContent] = useState(readPageContent);
  const [pageDrafts, setPageDrafts] = useState(readPageDrafts);
  const [livePages, setLivePages] = useState(null);
  const [sectionIndex, setSectionIndex] = useState(0);
  const [selected, setSelected] = useState(null);
  const [fields, setFields] = useState({});
  const [blocks, setBlocks] = useState(null);
  const [blocksChanged, setBlocksChanged] = useState(false);
  const [message, setMessage] = useState('');
  const [session, setSession] = useState(() => getAdminSession());
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authBusy, setAuthBusy] = useState(false);
  const [publishBusy, setPublishBusy] = useState(false);
  const refreshBeforeRetry = useRef(false);
  const [publishingSetup, setPublishingSetup] = useState(null);
  const [query, setQuery] = useState('');
  const [aboutPanel, setAboutPanel] = useState('Introduction');
  const [orderChangedTables, setOrderChangedTables] = useState([]);
  const [draggedRecord, setDraggedRecord] = useState(null);
  const isOAuthCallback = new URLSearchParams(window.location.search).has('oauth_popup');
  const handledOAuthCallback = useRef(false);
  const section = sections[sectionIndex];
  const records = rows.filter(row => row.table_name === section.table && !row.pendingDelete &&
    (!section.category || row.fields.Category === section.category)).sort((a, b) => compareRowsForSite(section.table, a, b));
  const shown = records.filter(row => String(titleOf(row)).toLowerCase().includes(query.toLowerCase()));
  const isAboutEditor = section.page === 'about';
  const isMasterDetail = Boolean(section.table) || isAboutEditor;
  const orderChanged = Boolean(section.table && orderChangedTables.includes(section.table));

  useEffect(() => {
    checkPublishingSetup().then(setPublishingSetup).catch(error => setPublishingSetup({ error: error.message }));
  }, []);

  useEffect(() => {
    if (!usesSupabase) return undefined;
    let active = true;
    const tables = [...new Set(sections.map(item => item.table).filter(Boolean))];
    Promise.all([
      ...tables.map(async table => {
      const records = await createSupabaseSource()(table).select({ maxRecords: 1000 }).firstPage();
      return records.map(record => ({ ...record, table_name: table }));
      }),
      readSitePage('home'),
      readSitePage('about'),
    ]).then(results => {
      if (!active) return;
      const groups = results.slice(0, tables.length);
      const live = new Map(groups.flat().map(row => [`${row.table_name}|${row.id}`, row]));
      const saved = readRows() || [];
      const bundled = new Map(snapshot.map(row => [`${row.table_name}|${row.id}`, row]));
      saved.forEach(row => {
        const key = `${row.table_name}|${row.id}`;
        const original = bundled.get(key);
        const isLocalChange = row.pendingDelete || row.id.startsWith('draft-') || !original ||
          JSON.stringify(row.fields) !== JSON.stringify(original.fields);
        if (isLocalChange) live.set(key, row);
      });
      const merged = [...live.values()];
      setLiveRows(groups.flat());
      setRows(merged);
      setSavedRows(merged);
      const remotePages = { ...readPageContent() };
      if (results[tables.length]) remotePages.home = results[tables.length];
      if (results[tables.length + 1]) remotePages.about = results[tables.length + 1];
      savePageContent(remotePages);
      setPageContent(remotePages);
      setLivePages({ home: results[tables.length], about: results[tables.length + 1] });
    }).catch(error => {
      if (active) setMessage(`Could not refresh content from Supabase. ${error.message}`);
    });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!isOAuthCallback || handledOAuthCallback.current) return;
    handledOAuthCallback.current = true;
    const params = new URLSearchParams(window.location.search);
    const code = params.get('code');
    const authError = params.get('error_description') || params.get('error');
    window.history.replaceState({}, '', window.location.pathname);
    if (authError || !code) {
      setMessage(authError || 'GitHub did not return an authorization code. Please try again.');
      return;
    }
    setAuthBusy(true);
    finishGitHubOAuth(code)
      .then(next => { setSession(next); setMessage('Signed in with GitHub.'); })
      .catch(error => setMessage(error.message || 'GitHub sign-in failed.'))
      .finally(() => setAuthBusy(false));
  }, [isOAuthCallback]);

  useEffect(() => {
    let active = true;
    setBlocks(null); setBlocksChanged(false);
    const row = rows.find(item => item.id === selected);
    if ((section.table === 'Projects List' || section.table === 'Writing List') && row) {
      const url = row.fields.jsonAttachement?.[0]?.url;
      if (!url) setBlocks([]);
      else fetch(url).then(response => {
        if (!response.ok) throw new Error();
        return response.json();
      }).then(data => { if (active && Array.isArray(data)) setBlocks(data); })
        .catch(() => { if (active) setMessage('Case study could not be loaded. Existing content will be kept.'); });
    }
    return () => { active = false; };
  // Reload blocks when selecting a record, including after changing sections.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selected, sectionIndex]);

  function choose(row) { setSelected(row.id); setFields({ ...row.fields }); setMessage(''); }
  const library = section.table === 'DesignLibraryData';
  function arrangeLibrary(ordered) {
    const byId = new Map(ordered.map(row => [row.id, row]));
    const current = records.find(row => row.id === selected);
    const moved = byId.get(selected);
    if (current && moved) {
      setFields(previous => ({
        ...previous, displayOrder: moved.fields.displayOrder,
        Category: previous.Category === current.fields.Category ? moved.fields.Category : previous.Category
      }));
    }
    setRows(previous => previous.map(row => row.table_name === section.table ? byId.get(row.id) || row : row));
    setOrderChangedTables(previous => previous.includes(section.table) ? previous : [...previous, section.table]);
  }
  function reorderRecord(fromId, toId) {
    if (!fromId || !toId || fromId === toId || query || section.category) return;
    const ordered = [...records];
    const from = ordered.findIndex(row => row.id === fromId);
    const to = ordered.findIndex(row => row.id === toId);
    if (from < 0 || to < 0) return;
    const [moved] = ordered.splice(from, 1);
    ordered.splice(to, 0, moved);
    const positions = new Map(ordered.map((row, index) => [row.id, index + 1]));
    setRows(previous => previous.map(row => positions.has(row.id)
      ? { ...row, fields: { ...row.fields, displayOrder: positions.get(row.id) } } : row));
    setOrderChangedTables(previous => previous.includes(section.table) ? previous : [...previous, section.table]);
  }
  function changeSection(index) {
    setSectionIndex(index); setSelected(null); setFields({}); setQuery(''); setMessage('');
  }
  useEffect(() => {
    if (!isMasterDetail || !records.length) return;
    const current = records.find(row => row.id === selected);
    if (!current) choose(records[0]);
  // Keep the selected detail synchronized as the live record list loads or changes.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sectionIndex, rows, selected]);
  function changeField(key, value) { setFields(previous => ({ ...previous, [key]: value })); }
  function categoryName(current) {
    const prefix = /^\d+\.\s*/;
    const name = window.prompt(current == null ? 'New category name' : 'Rename category', current?.replace(prefix, '') || '');
    const label = name?.trim().replace(prefix, '').trim();
    if (!label) return;
    if (records.some(row => row.fields.Category !== current &&
        (row.fields.Category || '').replace(prefix, '').toLowerCase() === label.toLowerCase())) {
      setMessage('A category with that name already exists.');
      return;
    }
    const number = Math.max(0, ...records.map(row => parseInt(row.fields.Category, 10) || 0)) + 1;
    return (current?.match(prefix)?.[0] || number + '. ') + label;
  }
  function addLibraryCategory() {
    const category = categoryName();
    if (category) addRecord(category);
  }
  function renameLibraryCategory(current) {
    const category = categoryName(current);
    if (!category || category === current) return;
    arrangeLibrary(records.map(row => (row.fields.Category || '') === current
      ? { ...row, fields: { ...row.fields, Category: category } } : row));
    setMessage('Category renamed. Save draft or publish to apply it.');
  }
  function stageRemoval(items, label) {
    if (publishBusy || !items.length) return;
    if (!window.confirm('Remove ' + label + '? Published items will go away only when you publish changes.')) return;
    const ids = new Set(items.map(row => row.id));
    setRows(previous => previous.map(row => belongsToSection(row, section) && ids.has(row.id)
      ? { ...row, pendingDelete: true } : row));
    if (ids.has(selected)) { setSelected(null); setFields({}); }
    setMessage('Removal staged. Save draft or publish to apply it.');
  }
  function addRecord(category) {
    const template = records[0];
    const fresh = Object.fromEntries(Object.entries(template?.fields || {}).map(([key, value]) =>
      [key, Array.isArray(value) ? [] : typeof value === 'boolean' ? false : '']));
    if (library) fresh.Category = typeof category === 'string' ? category : records.find(row => row.id === selected)?.fields.Category || '';
    if (section.category) fresh.Category = section.category;
    if (section.table === 'Projects List') {
      fresh.project_Id = String(Math.max(0, ...records.map(row => Number(row.fields.project_Id) || 0)) + 1);
      fresh.projectGroupName = 'PROJECTS';
    }
    if (section.table === 'Writing List') {
      fresh.writing_ID = String(Math.max(0, ...records.map(row => Number(row.fields.writing_ID) || 0)) + 1);
      fresh.writingGroupName = 'WRITINGS';
    }
    const orderedRecords = records.map((item, index) => ({ ...item, fields: { ...item.fields, displayOrder: index + 1 } }));
    fresh.displayOrder = orderedRecords.length + 1;
    const row = { table_name: section.table, id: 'draft-' + Date.now() + '-' + Math.random().toString(36).slice(2), fields: fresh };
    const positions = new Map(orderedRecords.map(item => [item.id, item]));
    setRows(previous => [...previous.map(item => positions.get(item.id) || item), row]);
    setOrderChangedTables(previous => previous.includes(section.table) ? previous : [...previous, section.table]);
    choose(row); setQuery('');
    setMessage('New draft. Add content and save.');
  }
  function persist(next) {
    try { localStorage.setItem(draftKey, JSON.stringify(next)); setRows(next); setSavedRows(next); return true; }
    catch (_) { setMessage('Could not save. Browser storage may be full.'); return false; }
  }
  const currentRow = records.find(row => row.id === selected);
  const savedPage = pageDrafts[section.page] ?? pageContent[section.page] ?? {};
  const editedPage = { ...savedPage, ...fields };
  const editedRow = currentRow ? { ...fields, ...(orderChanged ? { displayOrder: currentRow.fields.displayOrder } : {}) } : null;
  if (editedRow && blocksChanged && blocks) editedRow.jsonAttachement = [{
    filename: 'case-study.json',
    url: 'data:application/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(blocks)),
  }];
  const editedRows = editedRow ? rows.map(row => row === currentRow ? { ...row, fields: editedRow } : row) : rows;
  const rowsToCheck = editedRows.filter(row => row.table_name === section.table && !row.pendingDelete &&
    (row.id === selected || row.fields.displayOrder != null));
  const changedRows = baseline => {
    const byId = new Map(baseline.filter(row => row.table_name === section.table).map(row => [row.id, row.fields]));
    return rowsToCheck.filter(row => !sameContent(byId.get(row.id), row.fields));
  };
  const removals = rows.filter(row => belongsToSection(row, section) && row.pendingDelete);
  const savedRemovalIds = new Set(savedRows.filter(row => belongsToSection(row, section) && row.pendingDelete).map(row => row.id));
  const unsavedRemoval = removals.length !== savedRemovalIds.size || removals.some(row => !savedRemovalIds.has(row.id));
  const pendingRows = liveRows ? changedRows(liveRows) : [];
  const canSave = !publishBusy && (section.page ? !sameContent(editedPage, savedPage) : (unsavedRemoval || changedRows(savedRows).length > 0));
  const canPublish = Boolean(session?.access_token && !publishBusy && (section.page
    ? livePages && !sameContent(editedPage, livePages[section.page] ?? pageContent[section.page] ?? {})
    : liveRows && (pendingRows.length > 0 || removals.length > 0)));

  async function publish() {
    if (!canPublish) return;
    setPublishBusy(true);
    setMessage('');
    try {
      const publishSession = await getFreshAdminSession(refreshBeforeRetry.current);
      refreshBeforeRetry.current = false;
      setSession(publishSession);
      const token = publishSession.access_token;
      if (section.page) {
        const uploaded = await publishAssets(editedPage, token);
        await saveSitePage(section.page, uploaded, token);
        setLivePages(previous => ({ ...previous, [section.page]: uploaded }));
        const nextPage = { ...pageContent, [section.page]: uploaded };
        savePageContent(nextPage);
        setPageContent(nextPage);
        const nextDrafts = { ...pageDrafts };
        delete nextDrafts[section.page];
        localStorage.setItem(pageDraftKey, JSON.stringify(nextDrafts));
        setPageDrafts(nextDrafts);
        setFields({});
      } else {
        const published = new Map();
        for (const row of pendingRows) {
          const uploaded = await publishAssets(row.fields, token);
          await savePortfolioRecord(section.table, row.id, uploaded, token);
          const saved = { ...row, fields: uploaded };
          published.set(row.id, saved);
          setLiveRows(previous => [...previous.filter(item => item.table_name !== row.table_name || item.id !== row.id), saved]);
        }
        const removed = new Set();
        for (const row of removals) {
          const matches = item => item.table_name === row.table_name && item.id === row.id;
          if (liveRows.some(matches)) await removePortfolioRecord(row.table_name, row.id, token);
          removed.add(row.id);
          setLiveRows(previous => previous.filter(item => !matches(item)));
          setRows(previous => previous.filter(item => !matches(item)));
          setSavedRows(previous => previous.filter(item => !matches(item)));
        }
        persist(editedRows.filter(row => row.table_name !== section.table || !removed.has(row.id))
          .map(row => row.table_name === section.table ? published.get(row.id) || row : row));
        if (published.has(selected)) setFields(published.get(selected).fields);
        setBlocksChanged(false);
        setOrderChangedTables(previous => previous.filter(table => table !== section.table));
      }
      setMessage('Published. The live site now has these changes.');
    } catch (error) {
      if (isAdminSessionExpired(error)) {
        refreshBeforeRetry.current = true;
        setMessage('Your admin session expired. Save draft before signing out, then sign back in and publish again.');
      } else {
        setMessage('Publish failed. ' + (error.message || 'Please try again.'));
      }
    } finally { setPublishBusy(false); }
  }
  async function handleGitHubSignIn() {
    setAuthBusy(true); setMessage('');
    try {
      await startGitHubOAuth();
    } catch (error) {
      setMessage(error.message || 'GitHub sign-in failed.');
      setAuthBusy(false);
    } finally { setAuthBusy(false); }
  }
  async function handleEmailSignIn(event) {
    event.preventDefault();
    setAuthBusy(true); setMessage('');
    try {
      const next = await signInAdmin(email.trim(), password);
      refreshBeforeRetry.current = false; setSession(next); setPassword(''); setMessage('Signed in.');
    } catch (error) { setMessage(error.message || 'Email sign-in failed.'); }
    finally { setAuthBusy(false); }
  }
  function handleSignOut() {
    signOutAdmin(); setSession(null); setMessage('Signed out.');
  }
  function save() {
    if (!canSave) return;
    if (section.page) {
      const nextDrafts = { ...pageDrafts, [section.page]: editedPage };
      try {
        localStorage.setItem(pageDraftKey, JSON.stringify(nextDrafts));
        setPageDrafts(nextDrafts);
        setFields({});
        setMessage('Draft saved in this browser.');
      } catch (_) { setMessage('Could not save this draft. Browser storage may be full.'); }
    } else if (persist(editedRows)) {
      if (editedRow) setFields(editedRow);
      setBlocksChanged(false);
      setMessage('Draft saved in this browser.');
    }
  }
  function remove() {
    if (currentRow) stageRemoval([currentRow], titleOf(currentRow));
  }
  function updateBlock(index, key, value) {
    setBlocks(previous => previous.map((block, i) => i === index ? { ...block, [key]: value } : block));
    setBlocksChanged(true);
  }
  const specs = section.page ? pageFields[section.page] : recordFields[section.table] || [];
  const editingExperience = isAboutEditor && aboutPanel === 'Experience';
  const visibleSpecs = isAboutEditor
    ? specs.filter(([key]) => aboutPanel === 'Introduction' ? ['intro', 'avatar'].includes(key) : ['bio', 'location', 'map'].includes(key))
    : specs;
  const values = section.page ? { ...defaults[section.page], ...editedPage } : fields;
  if (!session) return <main className="content-admin admin-login-page">
    <header className="admin-login-brand"><span className="admin-mark">M</span><span>Portfolio</span></header>
    <Card as="section" className="admin-auth admin-login-card">
      {!supabaseAdminConfigured ? <p>Publishing is not configured in this website build.</p> : <>
        <h1>Sign in</h1>
        <Button type="button" variant="primary" disabled={authBusy} onClick={handleGitHubSignIn}>
          {authBusy ? 'Connecting…' : 'Continue with GitHub'}
        </Button>
        <div className="admin-login-divider"><span>or</span></div>
        <form className="admin-login-form" onSubmit={handleEmailSignIn}>
          <label>Email<input type="email" autoComplete="username" value={email} onChange={event => setEmail(event.target.value)} required /></label>
          <label>Password<input type="password" autoComplete="current-password" value={password} onChange={event => setPassword(event.target.value)} required /></label>
          <Button type="submit" variant="secondary" disabled={authBusy}>{authBusy ? 'Signing in…' : 'Sign in with email'}</Button>
        </form>
        {message && <p role="status" className="admin-auth-message">{message}</p>}
      </>}
    </Card>
  </main>;
  return <main className="content-admin">
    <header className="admin-topbar">
      <a className="admin-brand" href="/AdminContentManagement"><span className="admin-mark">M</span><span>Portfolio</span></a>
    <nav className="admin-section-tabs" role="tablist" aria-label="Content sections">{sections.map((item, index) => {
        const Icon = sectionIcons[item.name];
        const hasRemoval = rows.some(row => row.pendingDelete && belongsToSection(row, item));
        return <button key={item.name} type="button" role="tab" title={item.name} aria-selected={index === sectionIndex}
          className={index === sectionIndex ? 'active' : ''} onClick={() => changeSection(index)}
          aria-label={hasRemoval ? item.name + ', pending removals' : item.name}>
          <Icon aria-hidden="true" /><span>{item.name === 'About Me' ? 'About' : item.name}</span>
          {hasRemoval && <span className="admin-pending-dot" aria-hidden="true" />}
        </button>;
      })}</nav>
      <div className="admin-header-actions" role="group" aria-label="Content actions">
        <Button className="admin-save" variant="secondary" onClick={save} disabled={!canSave}>Save draft</Button>
        <Button className="admin-publish" variant="primary" onClick={publish} disabled={!canPublish}>{publishBusy ? 'Publishing…' : 'Publish changes'}</Button>
      </div>
      <details className="admin-account">
        <summary aria-label="Account menu" title={session.user.email}>
          <span className="admin-account-avatar" aria-hidden="true">{session.user.email?.[0]?.toUpperCase() || 'M'}</span>
          <FiChevronDown aria-hidden="true" />
        </summary>
        <div className="admin-account-panel">
          <span className="admin-account-email">{session.user.email}</span>
          <a href="/" target="_blank" rel="noreferrer"><FiExternalLink aria-hidden="true" /> Open website</a>
          <button type="button" onClick={handleSignOut}><FiLogOut aria-hidden="true" /> Sign out</button>
        </div>
      </details>
    </header>
    {publishingSetup && (!publishingSetup.configured || !publishingSetup.hasRecords || !publishingSetup.hasBucket || publishingSetup.error) &&
      <p role="status" className="admin-notice admin-setup-notice">
        {publishingSetup.error ? 'Could not check Supabase setup. ' + publishingSetup.error :
          !publishingSetup.configured ? 'Add the Supabase URL and publishable key to the site build environment.' :
          !publishingSetup.hasRecords && !publishingSetup.hasBucket ? 'Supabase setup is incomplete. Import the portfolio records and create the portfolio-media bucket before publishing.' :
          !publishingSetup.hasRecords ? 'No portfolio records are in Supabase yet. Import your existing content before switching the live site to Supabase.' :
          'The portfolio-media bucket is missing. Run the Supabase setup SQL before uploading images.'}
      </p>}
    <div className="admin-layout">
      <section className={`admin-editor${isMasterDetail ? ' admin-editor-master-detail' : ''}`}>
        <h2>{section.name}</h2>
        <div className="admin-editor-body">
          <aside className="admin-record-column">
            {isAboutEditor ? <nav className="admin-records admin-about-sections" aria-label="About sections">
              {['Introduction', 'Background', 'Experience'].map(item => <button key={item} type="button" className={aboutPanel === item ? 'active' : ''}
                onClick={() => setAboutPanel(item)}>{item}</button>)}
            </nav> : section.table && <>
              <div className="admin-record-picker"><input value={query} onChange={event => setQuery(event.target.value)} placeholder="Search content" />
                {!section.category && <AddButton label={library ? 'Add category' : 'Add record'} onClick={library ? addLibraryCategory : addRecord} disabled={publishBusy} />}
                {!query && !section.category && !library && <span className="admin-sort-hint">Drag rows to reorder</span>}</div>
              {removals.length > 0 && <div className="admin-record-picker">
                <span role="status">{removals.length} {removals.length === 1 ? 'item' : 'items'} marked for removal</span>
                <button type="button" disabled={publishBusy} onClick={() => {
                  setRows(previous => previous.map(row => belongsToSection(row, section) && row.pendingDelete
                    ? { ...row, pendingDelete: false } : row));
                  setMessage('Pending removals undone.');
                }}>Undo removals</button>
              </div>}
              {library ? <LibraryTree records={records} selected={selected} choose={choose} title={titleOf}
                query={query} onMove={arrangeLibrary} busy={publishBusy} onAdd={addRecord}
                onRename={renameLibraryCategory} onRemove={stageRemoval} /> :
              <div className="admin-records">{shown.map(row => <div key={row.id} className="admin-record-item"
                draggable={!query && !section.category} onDragStart={event => { setDraggedRecord(row.id); event.dataTransfer.effectAllowed = 'move'; }}
                onDragOver={event => event.preventDefault()} onDrop={event => { event.preventDefault(); reorderRecord(draggedRecord, row.id); setDraggedRecord(null); }}
                onDragEnd={() => setDraggedRecord(null)}>
                <button type="button" className={selected === row.id ? 'active' : ''} onClick={() => choose(row)}>
                  {!query && !section.category && <span className="admin-record-grip" aria-hidden="true">⠿</span>}
                  <span className="admin-record-title">{titleOf(row)}</span>
                </button>
              </div>)}</div>}
            </>}
          </aside>
          <div className="admin-detail-column" key={sectionIndex + ":" + (selected || "")}>
          {(section.page || selected) ? <>
          {editingExperience ? <ExperienceEditor content={values} setFields={setFields} busy={publishBusy} />
            : <div className="admin-fields">{visibleSpecs.map(([key, label, type]) => {
            const value = values[key] ?? '';
            const change = next => {
              if (section.page) setFields(previous => ({ ...previous, [key]: next }));
              else changeField(key, next);
            };
            return <div className="admin-field" key={key}><div className="admin-label">{label}</div>
              {type === 'images' ? <ImageEditor value={value} onChange={change} single={['Project_Image', 'CoverPic', 'ToolLogo', 'writerAvatar'].includes(key)} />
              : type === 'image' ? <PageImage value={value} onChange={change} />
              : type === 'check' ? <input type="checkbox" checked={value === true || value === 'checked'} onChange={event => change(event.target.checked ? 'checked' : '')} />
              : <textarea aria-label={label} rows={String(value).length > 90 ? 4 : 1} value={String(value)} onChange={event => change(event.target.value)} />}
            </div>;
          })}</div>}
          {(section.table === 'Projects List' || section.table === 'Writing List') && blocks && <div className="admin-blocks">
            <h3>Page content</h3>
            {blocks.map((block, index) => <details key={index}><summary>{index + 1}. {block.elementTitle || block.elementType || 'Section'}</summary>
              {['elementTitle', 'elementBrief', 'elementCaptions'].map(key => <label key={key}>
                {{ elementTitle: 'Heading', elementBrief: 'Description', elementCaptions: 'Caption' }[key]}
                <textarea value={typeof block[key] === 'string' ? block[key] : ''} onChange={event => updateBlock(index, key, event.target.value)} />
              </label>)}
              {['img', 'coverImg', 'video'].includes(block.elementType) ?
                <div className="admin-field"><div className="admin-label">Media URL</div>
                  {block.elementType === 'video' ? <input value={block.elementData || ''} onChange={event => updateBlock(index, 'elementData', event.target.value)} />
                    : <PageImage value={block.elementData} onChange={value => updateBlock(index, 'elementData', value)} />}</div>
                : typeof block.elementData === 'string' && !['spacer_small', 'spacer_medium', 'spacer_large', 'divider'].includes(block.elementType) &&
                  <label>Content<textarea rows={4} value={block.elementData} onChange={event => updateBlock(index, 'elementData', event.target.value)} /></label>}
              {Array.isArray(block.elementData) && ['bulletList', 'numberList', 'overview'].includes(block.elementType) &&
                <div className="admin-block-list">{block.elementData.map((item, itemIndex) =>
                  <label key={itemIndex}>{typeof item === 'object' ? Object.keys(item).join(', ') : 'Item ' + (itemIndex + 1)}
                    <textarea value={typeof item === 'object' ? Object.values(item).join('\n') : item}
                      onChange={event => {
                        const next = [...block.elementData];
                        next[itemIndex] = typeof item === 'object' ? { ...item, [Object.keys(item)[0]]: event.target.value } : event.target.value;
                        updateBlock(index, 'elementData', next);
                      }} />
                  </label>)}
                  {block.elementType !== 'overview' && <AddButton label="Add list item" onClick={() => updateBlock(index, 'elementData', [...block.elementData, ''])} />}
                </div>}
              <button onClick={() => { setBlocks(blocks.filter((_, i) => i !== index)); setBlocksChanged(true); }}>Remove section</button>
            </details>)}
            <AddButton label="Add text section" icon={FiType} onClick={() => { setBlocks([...blocks, { elementOrder: blocks.length + 1, elementType: 'p', elementData: '' }]); setBlocksChanged(true); }} />
            <AddButton label="Add image section" icon={FiImage} onClick={() => { setBlocks([...blocks, { elementOrder: blocks.length + 1, elementType: 'img', elementData: '' }]); setBlocksChanged(true); }} />
          </div>}
          {selected && !library && !section.category && <div className="admin-actions"><button type="button" onClick={remove} disabled={publishBusy}>Remove record</button></div>}
          {orderChanged && <p className="admin-order-note" role="status">Order changed. Save draft or publish to apply it.</p>}
          </> : <p>Select a record to edit its content.</p>}
          </div>
        </div>
      </section>
    </div>
    {message && <p role="status" className="admin-notice">{message}</p>}
  </main>;
}
