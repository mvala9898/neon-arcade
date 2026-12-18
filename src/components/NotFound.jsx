export default function NotFound({ onGoHome }) {
  const handleHomeClick = (event) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) {
      return;
    }
    event.preventDefault();
    onGoHome();
  };

  return (
    <section className="not-found" aria-labelledby="not-found-title">
      <p className="hero-tag">404 • WRONG TURN</p>
      <h1 id="not-found-title">This level does not exist</h1>
      <p>The page may have moved. Head back to the arcade lobby and choose a game.</p>
      <a className="btn-primary" href="/" onClick={handleHomeClick}>
        Back to Lobby
      </a>
    </section>
  );
}
