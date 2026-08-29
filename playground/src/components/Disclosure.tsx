import { useState } from "react";

export default function Disclosure() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <section className="component-demo">
      <h2>3. Disclosure</h2>

      <p>
        Accessible disclosure using a native button with aria-expanded and
        aria-controls.
      </p>

      <button
        type="button"
        className="disclosure-button"
        aria-expanded={isOpen}
        aria-controls="study-tips-panel"
        onClick={() => setIsOpen((current) => !current)}
      >
        {isOpen ? "Hide study tips" : "Show study tips"}
      </button>

      <div
        id="study-tips-panel"
        className="disclosure-panel"
        hidden={!isOpen}
      >
        <h3>Study tips</h3>
        <ul>
          <li>Break large topics into smaller sessions.</li>
          <li>Use active recall instead of only rereading notes.</li>
          <li>Review difficult material again after a short break.</li>
        </ul>
      </div>
    </section>
  );
}