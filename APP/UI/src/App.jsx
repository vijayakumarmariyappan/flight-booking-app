import "./App.css";
import reactLogo from "./assets/react.svg";
import PopularDestinations from "./components/PopularDestinations.jsx";

export default function App() {
  const handleDestinationClick = (destination) => {
    alert(`Search flights to ${destination.city} (${destination.code})`);
  };

  return (
    <div className='App'>
      <div className='hero-section'>
        <h1 style={{ color: "#00c6ff" }}>SkyBook ✈️</h1>
        <p className='subtitle'>Find the best flights</p>
        <div className='circle-container'>
          {[...Array(8)].map((_, i) => (
            <div
              key={i}
              className='circle'
              style={{ animationDelay: `${i * 0.2}s` }}
            />
          ))}
          <a href='https://react.dev' target='_blank'>
            <img src={reactLogo} className='logo react' alt='React logo' />
          </a>
        </div>
      </div>
      <PopularDestinations onDestinationClick={handleDestinationClick} />
    </div>
  );
}
