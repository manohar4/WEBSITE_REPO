import { useEffect, useState } from 'react';
import { readSitePage } from './supabaseAdmin';

const key = 'portfolio-page-content-v1';
export function readPageContent() {
  try { return JSON.parse(localStorage.getItem(key)) || {}; }
  catch (_) { return {}; }
}
export function savePageContent(content) {
  localStorage.setItem(key, JSON.stringify(content));
}
export function usePageContent(page) {
  const [content, setContent] = useState(() => readPageContent()[page] || {});
  useEffect(() => {
    let active = true;
    readSitePage(page).then(remote => {
      if (!active || !remote) return;
      const next = { ...readPageContent(), [page]: remote };
      savePageContent(next);
      setContent(remote);
    }).catch(() => {});
    const refresh = () => setContent(readPageContent()[page] || {});
    window.addEventListener('storage', refresh);
    return () => {
      active = false;
      window.removeEventListener('storage', refresh);
    };
  }, [page]);
  return content;
}
