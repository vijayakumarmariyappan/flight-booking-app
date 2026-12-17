import { useState, useEffect } from "react";
import "./PopularDestinations.css";

const API_BASE = window._env_?.API_BASE || "http://localhost:80";

export default function PopularDestinations({ onDestinationClick }) {
  const [destinations, setDestinations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetch(`${API_BASE}/api/destinations/popular`)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((data) => setDestinations(data.results))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="destinations-loading">Loading destinations...</div>;
  if (error) return <div className="destinations-error">Could not load destinations</div>;

  return (
    <section className="popular-destinations">
      <h2>Popular Destinations</h2>
      <div className="destinations-grid">
        {destinations.map((d) => (
          <div
            key={d.id}
            className="destination-card"
            onClick={() => onDestinationClick?.(d)}
          >
            <img src={d.imageUrl} alt={d.city} loading="lazy" />
            <div className="destination-info">
              <h3>{d.city}</h3>
              <p className="price">From &#8377;{d.lowestPrice.toLocaleString("en-IN")}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
