import "./App.css";
import ModalDialog from "./components/ModalDialog";

function App() {
  return (
    <main className="app">
      <header className="page-header">
        <p className="eyebrow">FE-05 PLAYGROUND</p>

        <h1>Accessible Component Fundamentals</h1>

        <p>
          Three interactive components implemented from scratch
          using React, TypeScript, and WAI-ARIA patterns.
        </p>
      </header>

      <ModalDialog />
    </main>
  );
}

export default App;