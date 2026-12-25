import React, { useLayoutEffect, useRef } from 'react';

interface DialogProps {
  label: string;
  onClose: () => void;
  className: string;
  children: React.ReactNode;
}

/** The browser's own modal: keeps focus inside, closes with Escape and returns focus to where it was. */
export const Dialog: React.FC<DialogProps> = ({ label, onClose, className, children }) => {
  const ref = useRef<HTMLDialogElement>(null);

  // Layout effect: the dialog must close while it is still in the page, or the browser cannot return the focus
  useLayoutEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  return (
    // Clicking outside is a shortcut for the mouse; Escape does the same for the keyboard
    // eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-noninteractive-element-interactions
    <dialog
      ref={ref}
      aria-label={label}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === ref.current) onClose(); // the area around the content
      }}
      className={`text-slate-100 backdrop:bg-black/70 ${className}`}
    >
      {children}
    </dialog>
  );
};
