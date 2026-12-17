import "./App.css";
import reactLogo from "./assets/react.svg";
export default function App() {
  return (
    <div className='App'>
      <div className='hero-section'>
        <h1 style={{ color: "#00c6ff" }}>Enosis 🌱</h1>
        <p className='subtitle'>Self-service Deployments</p><p>{window._env_.key1}</p>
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
          <br />
          <span style={{ fontSize: "1.5rem", color: "#00c6ff" }}>
            Built from React Seed Code
          </span>
        </div>
      </div>
    </div>
  );
}
