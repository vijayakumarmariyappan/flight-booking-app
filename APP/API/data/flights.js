const airlines = ["IndiGo", "Air India", "SpiceJet", "Vistara", "GoFirst", "AirAsia India", "Akasa Air"];

const routes = [
  { from: "DEL", to: "BOM" }, { from: "BOM", to: "DEL" },
  { from: "DEL", to: "BLR" }, { from: "BLR", to: "DEL" },
  { from: "BOM", to: "BLR" }, { from: "BLR", to: "BOM" },
  { from: "DEL", to: "MAA" }, { from: "MAA", to: "DEL" },
  { from: "DEL", to: "CCU" }, { from: "CCU", to: "DEL" },
  { from: "BOM", to: "HYD" }, { from: "HYD", to: "BOM" },
  { from: "DEL", to: "HYD" }, { from: "HYD", to: "DEL" },
  { from: "BLR", to: "MAA" }, { from: "MAA", to: "BLR" },
  { from: "BOM", to: "GOI" }, { from: "GOI", to: "BOM" },
  { from: "DEL", to: "GOI" }, { from: "GOI", to: "DEL" },
  { from: "BOM", to: "COK" }, { from: "COK", to: "BOM" },
  { from: "DEL", to: "JAI" }, { from: "JAI", to: "DEL" },
  { from: "BLR", to: "HYD" }, { from: "HYD", to: "BLR" },
  { from: "CCU", to: "BLR" }, { from: "BLR", to: "CCU" },
  { from: "BOM", to: "AMD" }, { from: "AMD", to: "BOM" },
];

function seededRandom(seed) {
  let s = seed;
  return () => {
    s = (s * 16807 + 0) % 2147483647;
    return s / 2147483647;
  };
}

function generateFlights() {
  const flights = [];
  let id = 1;

  for (const route of routes) {
    const flightCount = 2 + (id % 3);
    for (let i = 0; i < flightCount; i++) {
      const rand = seededRandom(id * 1000 + i);
      const airline = airlines[Math.floor(rand() * airlines.length)];
      const departHour = 5 + Math.floor(rand() * 16);
      const departMin = Math.floor(rand() * 4) * 15;
      const durationMin = 90 + Math.floor(rand() * 180);
      const arriveTotal = departHour * 60 + departMin + durationMin;
      const arriveHour = Math.floor(arriveTotal / 60) % 24;
      const arriveMin = arriveTotal % 60;
      const stops = rand() < 0.6 ? 0 : 1;
      const basePrice = 2500 + Math.floor(rand() * 8000);

      flights.push({
        id: `FL${String(id).padStart(4, "0")}`,
        airline,
        flightNumber: `${airline.substring(0, 2).toUpperCase()}${100 + id}`,
        from: route.from,
        to: route.to,
        departure: `${String(departHour).padStart(2, "0")}:${String(departMin).padStart(2, "0")}`,
        arrival: `${String(arriveHour).padStart(2, "0")}:${String(arriveMin).padStart(2, "0")}`,
        durationMinutes: durationMin,
        stops,
        price: basePrice,
        currency: "INR",
        seatsAvailable: 5 + Math.floor(rand() * 150),
      });
      id++;
    }
  }
  return flights;
}

const flights = generateFlights();

export default flights;
