import { useEffect, useRef, useState } from "react";

const FOCUSABLE_SELECTOR = [
  "button:not([disabled])",
  "a[href]",
  "input:not([disabled])",
  "select:not([disabled])",
  "textarea:not([disabled])",
  '[tabindex]:not([tabindex="-1"])',
].join(",");

export default function ModalDialog() {
  const [isOpen, setIsOpen] = useState(false);

  const dialogRef = useRef<HTMLDivElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  function openDialog() {
    previousFocusRef.current = document.activeElement as HTMLElement;
    setIsOpen(true);
  }

  function closeDialog() {
    setIsOpen(false);

    requestAnimationFrame(() => {
      previousFocusRef.current?.focus();
    });
  }

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const dialog = dialogRef.current;

    if (!dialog) {
      return;
    }

    const focusableElements =
      dialog.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR);

    focusableElements[0]?.focus();
  }, [isOpen]);

  function handleKeyDown(
    event: React.KeyboardEvent<HTMLDivElement>,
  ) {
    if (event.key === "Escape") {
      event.preventDefault();
      closeDialog();
      return;
    }

    if (event.key !== "Tab") {
      return;
    }

    const dialog = dialogRef.current;

    if (!dialog) {
      return;
    }

    const focusableElements = Array.from(
      dialog.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
    );

    if (focusableElements.length === 0) {
      event.preventDefault();
      dialog.focus();
      return;
    }

    const firstElement = focusableElements[0];
    const lastElement =
      focusableElements[focusableElements.length - 1];

    if (
      event.shiftKey &&
      document.activeElement === firstElement
    ) {
      event.preventDefault();
      lastElement.focus();
    } else if (
      !event.shiftKey &&
      document.activeElement === lastElement
    ) {
      event.preventDefault();
      firstElement.focus();
    }
  }

  return (
    <section className="component-demo">
      <h2>1. Modal Dialog</h2>

      <p>
        Accessible modal with focus trapping, Escape support,
        and focus restoration.
      </p>

      <button type="button" onClick={openDialog}>
        Open modal
      </button>

      {isOpen && (
        <div className="modal-backdrop">
          <div
            ref={dialogRef}
            className="modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-title"
            aria-describedby="modal-description"
            tabIndex={-1}
            onKeyDown={handleKeyDown}
          >
            <h3 id="modal-title">
              Confirm study session
            </h3>

            <p id="modal-description">
              Start a focused 30-minute study session?
            </p>

            <div className="modal-actions">
              <button
                type="button"
                onClick={closeDialog}
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={closeDialog}
              >
                Start session
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}