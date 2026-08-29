import { useRef, useState } from "react";

const tabs = [
  {
    id: "overview",
    label: "Overview",
    content:
      "Review the main study goals, deadlines, and current progress.",
  },
  {
    id: "tasks",
    label: "Tasks",
    content:
      "Track assignments, practice sessions, and revision tasks.",
  },
  {
    id: "resources",
    label: "Resources",
    content:
      "Keep useful links, notes, and reference material in one place.",
  },
];

export default function Tabs() {
  const [activeIndex, setActiveIndex] = useState(0);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  function activateTab(index: number) {
    setActiveIndex(index);
    tabRefs.current[index]?.focus();
  }

  function handleKeyDown(
    event: React.KeyboardEvent<HTMLButtonElement>,
    index: number,
  ) {
    if (event.key === "ArrowRight") {
      event.preventDefault();
      activateTab((index + 1) % tabs.length);
    }

    if (event.key === "ArrowLeft") {
      event.preventDefault();
      activateTab((index - 1 + tabs.length) % tabs.length);
    }

    if (event.key === "Home") {
      event.preventDefault();
      activateTab(0);
    }

    if (event.key === "End") {
      event.preventDefault();
      activateTab(tabs.length - 1);
    }
  }

  return (
    <section className="component-demo">
      <h2>2. Tabs</h2>

      <p>
        Keyboard-accessible tabs with automatic activation and arrow-key
        navigation.
      </p>

      <div
        className="tabs"
        role="tablist"
        aria-label="Study dashboard sections"
      >
        {tabs.map((tab, index) => {
          const selected = activeIndex === index;

          return (
            <button
              key={tab.id}
              ref={(element) => {
                tabRefs.current[index] = element;
              }}
              id={`tab-${tab.id}`}
              type="button"
              role="tab"
              aria-selected={selected}
              aria-controls={`panel-${tab.id}`}
              tabIndex={selected ? 0 : -1}
              className={selected ? "selected-tab" : ""}
              onClick={() => setActiveIndex(index)}
              onKeyDown={(event) => handleKeyDown(event, index)}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {tabs.map((tab, index) => {
        const selected = activeIndex === index;

        return (
          <div
            key={tab.id}
            id={`panel-${tab.id}`}
            role="tabpanel"
            aria-labelledby={`tab-${tab.id}`}
            hidden={!selected}
            tabIndex={0}
            className="tab-panel"
          >
            <h3>{tab.label}</h3>
            <p>{tab.content}</p>
          </div>
        );
      })}
    </section>
  );
}