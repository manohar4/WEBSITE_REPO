import React, { useEffect } from "react";

const BottomDrawer = ({ children, isOpen, onClose }) => {
  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <>
    {/* Backdrop - Covers entire screen but allows interaction only for the drawer */}
    {isOpen && (
      <div
        onClick={onClose}
        className="fixed inset-0 bg-black bg-opacity-50 backdrop-blur-sm transition-opacity duration-500 ease-in-out z-[999]"
      ></div>
    )}
  
    {/* Drawer Wrapper - No longer full-screen, only holds the drawer */}
    <div className="fixed bottom-0 left-0 right-0 z-[1000] flex justify-center pointer-events-none">
      {/* Drawer Content - Only this part is interactive */}
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Contact form"
        className={`w-fit bg-[var(--bg-color2)] rounded-t-lg shadow-lg p-6 border-t-[0.3rem] border-t-[#ff7744f0] max-h-[90vh] overflow-y-auto transition-transform duration-500 ease-in-out pointer-events-auto ${
          isOpen ? "translate-y-0" : "translate-y-full"
        }`}
      >
        {/* Drawer Handle */}
        <button type="button" aria-label="Close contact form" className="flex w-full justify-center p-2 mb-4" onClick={onClose}>
          <div className="w-10 h-1 bg-gray-300 rounded-full" />
        </button>
  
        {/* Drawer Children */}
        {children}
      </div>
    </div>
  </>
  );
};

export default BottomDrawer;
