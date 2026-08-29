import "./App.css";
import ModalDialog from "./components/ModalDialog";
import Tabs from "./components/Tabs";
import Disclosure from "./components/Disclosure";

function App() {
  return (
    <main className="app">
      <header className="page-header">
        <p className="eyebrow">FE-05 PLAYGROUND</p>

        <h1>Accessible Component Fundamentals</h1>

        <p>
          Three interactive components implemented from scratch using React,
          TypeScript, and WAI-ARIA patterns.
        </p>
      </header>

      <div className="component-stack">
        <ModalDialog />
        <Tabs />
        <Disclosure />
      </div>
    </main>
  );
}

export default App;