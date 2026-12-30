export const topics = [
  "Technology",
  "Business",
  "Science",
  "Sports",
  "World",
  "Politics",
  "Health",
  "Education",
  "Culture",
];
export const stories = [
  [
    "city",
    "Science",
    "Space",
    "A new satellite maps heat across Indian cities",
    "Science Desk",
    "12 min",
    "The latest maps include nighttime readings. They reveal hot spots that daytime averages can miss.",
    "A new satellite is mapping how long city streets hold heat after dark. Researchers are comparing the readings with tree cover and building density.",
    "The hottest areas at night are often the places with the fewest trees. The maps give planners a way to compare neighborhoods block by block.",
    "https://earthobservatory.nasa.gov/",
  ],
  [
    "bus",
    "Local",
    "Local",
    "Vijayawada adds electric buses on three routes",
    "City Desk",
    "38 min",
    "The expanded service links residential areas with the railway station and nearby colleges.",
    "Passengers can now board an electric bus on three routes across Vijayawada. The pilot gives daily commuters a quieter alternative during peak hours.",
    "The next round of timetables will use passenger counts to adjust the number of buses at each stop.",
    "https://www.apsrtc.ap.gov.in/",
  ],
  [
    "solar",
    "Education",
    "Energy",
    "Schools turn rooftop sunlight into power",
    "The Journal",
    "1 hour",
    "Schools are putting unused roof space to work to power classrooms.",
    "Teachers are using the solar installations to bring science lessons to life. Students can see how cloud cover changes the output of each panel.",
    "A new display in the entrance hall compares energy generated each day with classroom demand.",
    "https://mnre.gov.in/",
  ],
  [
    "wind",
    "Technology",
    "Technology",
    "How small teams are building weather tools",
    "Tech Report",
    "2 hours",
    "Low-cost sensors are making neighborhood weather patterns easier to understand.",
    "A small network of stations measures temperature, wind and rainfall at street level. Each station sends a reading every few minutes.",
    "The team has added a shared map so residents can compare readings before they travel.",
    "https://wmo.int/",
  ],
  [
    "city",
    "World",
    "World",
    "Riverfront parks bring cities closer to the water",
    "World Desk",
    "3 hours",
    "Public walking paths are reconnecting neighborhoods with the rivers that shaped them.",
    "In several cities, old waterfront roads are being converted into open parks. Designers have left space for native grasses and seasonal changes in water level.",
    "A new round of public workshops gives residents a say in choosing accessible routes.",
    "https://unhabitat.org/",
  ],
  [
    "solar",
    "Business",
    "Business",
    "Small businesses share a community solar roof",
    "Market Desk",
    "4 hours",
    "Shops in one market are pooling their resources to buy rooftop solar equipment.",
    "The project lets businesses with limited roof space take part. A common meter tracks generation while each shop can view its own usage.",
    "The group is testing a dashboard that forecasts how much power is available each afternoon.",
    "https://www.iea.org/",
  ],
  [
    "bus",
    "Sports",
    "Sports",
    "A car-free Sunday route welcomes runners",
    "Sports Desk",
    "5 hours",
    "A neighborhood running club is opening a short circuit to walkers, runners and families.",
    "Volunteers marked out a loop with water stops, shaded rest areas and a shorter route for newcomers.",
    "The organizers have added public transport directions to the start of the circuit.",
    "https://worldathletics.org/",
  ],
  [
    "wind",
    "Health",
    "Health",
    "New gardens add shade to clinic courtyards",
    "Health Desk",
    "6 hours",
    "More outdoor seating gives visitors a sheltered place to wait.",
    "Local gardeners chose native trees and planned paths around quieter seating areas.",
    "Visitors can now reach the garden through a ramp near the main entrance.",
    "https://www.who.int/",
  ],
  [
    "city",
    "Politics",
    "Politics",
    "City council opens public budget workshops",
    "Civic Desk",
    "8 hours",
    "Residents can compare proposed projects at neighborhood meetings.",
    "Small groups will review street, park and bus proposals and submit their priorities.",
    "The council has added an evening session for people who work during the day.",
    "https://www.india.gov.in/",
  ],
  [
    "city",
    "Culture",
    "Culture",
    "Artists turn old bridges into an open-air gallery",
    "Arts Desk",
    "9 hours",
    "Murals along the river recall stories from the city’s oldest neighborhoods.",
    "Local artists interviewed residents and used the stories to design a series of painted panels.",
    "The artists have published walking maps that connect the works.",
    "https://www.unesco.org/",
  ],
].map(
  (
    [art, topic, category, title, source, age, summary, body, update, url],
    id,
  ) => ({
    id,
    art,
    topic,
    category,
    title,
    source,
    age,
    summary,
    body,
    update,
    url,
  }),
);
export const defaults = {
  name: "Ananya Rao",
  email: "ananya@example.com",
  country: "India",
  state: "Andhra Pradesh",
  city: "Vijayawada",
  topics: ["Science", "Technology", "World"],
  tags: ["Spaceflight", "Solar energy"],
  frequency: "Daily",
  time: "07:30",
  zone: "Asia/Kolkata",
  emailTopics: ["Science", "Technology", "World"],
  saved: [0, 2, 3],
  read: [2],
  history: [0, 2],
  feedback: {},
  alerts: [],
  theme: "Light",
};
export const toggle = (list, item) =>
  list.includes(item) ? list.filter((v) => v !== item) : [...list, item];
export const dateLabel = (options) =>
  new Date().toLocaleDateString("en-IN", options);
export function ranked(u) {
  function score(s) {
    return (
      (u.topics.includes(s.topic) ? 6 : 0) +
      (s.topic === "Local" && s.title.includes(u.city) ? 7 : 0) +
      (u.tags.some((t) =>
        s.title.toLowerCase().includes(t.toLowerCase().split(" ")[0]),
      )
        ? 3
        : 0) +
      (u.feedback[s.id] || 0) * 15 -
      (u.read.includes(s.id) ? 4 : 0) +
      (s.id === 0 ? 2 : 0)
    );
  }
  return [...stories].sort((a, b) => score(b) - score(a));
}
