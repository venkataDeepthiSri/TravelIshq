function DestinationStatus({ loading, error, empty, reload, children }) {
  if (loading) {
    return (
      <main className="page-section">
        <div className="container">
          <p>Loading destinations...</p>
        </div>
      </main>
    );
  }

  if (empty) {
    return (
      <main className="page-section">
        <div className="container">
          <p>No destinations are available yet.</p>
        </div>
      </main>
    );
  }

  if (error) {
    return (
      <main className="page-section">
        <div className="container">
          <p className="planner-message error">{error}</p>
          <button type="button" className="btn btn-gold" onClick={reload}>
            Retry
          </button>
        </div>
      </main>
    );
  }

  return children;
}

export default DestinationStatus;
