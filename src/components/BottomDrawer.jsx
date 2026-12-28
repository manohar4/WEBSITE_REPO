import React, { useEffect, useRef } from "react";

export default function BottomDrawer({ children, isOpen, onClose }) {
  const ref = useRef(null);

  useEffect(() => {
    if (!isOpen) return;
    const dialog = ref.current;
    const overflow = document.body.style.overflow;
    dialog.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      dialog.close();
      document.body.style.overflow = overflow;
    };
  }, [isOpen]);

  if (!isOpen) return null;
  return (
    <dialog ref={ref} className="say-hi-dialog" aria-label="Contact form"
      onCancel={onClose} onClick={event => {
        if (event.target !== event.currentTarget) return;
        const rect = event.currentTarget.getBoundingClientRect();
        if (event.clientX < rect.left || event.clientX > rect.right ||
            event.clientY < rect.top || event.clientY > rect.bottom) onClose();
      }}>
      <button type="button" className="say-hi-close" aria-label="Close contact form" onClick={onClose}>×</button>
      {children}
    </dialog>
  );
}
