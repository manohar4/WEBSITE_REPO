import { useEffect, useState } from 'react';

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
    const refresh = () => setContent(readPageContent()[page] || {});
    window.addEventListener('storage', refresh);
    return () => window.removeEventListener('storage', refresh);
  }, [page]);
  return content;
}
