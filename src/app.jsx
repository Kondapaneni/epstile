import { createRoot } from "react-dom/client";
import { useState, useEffect } from "react";
import {
  Bookmark,
  Share2,
  ThumbsUp,
  ThumbsDown,
  Search,
  Check,
  ArrowRight,
  Eye,
  EyeOff,
  ExternalLink,
  BookmarkCheck,
} from "lucide-react";
import "@fontsource-variable/newsreader";
import "@fontsource-variable/newsreader/wght-italic.css";
import "@fontsource-variable/dm-sans";
import "./style.css";
import pages from "./pages.json";
import {
  defaults,
  stories,
  topics,
  toggle,
  ranked,
  dateLabel,
} from "./data.js";

import { Router, Link, go, useRoute } from "./navigation.jsx";
const img = (k) => "/art/" + k + ".webp";
const auth = ["login", "register", "forgot", "reset", "verify"];
const setup = ["topics", "interests", "location", "preferences"];
const isAppPage = (page) =>
  !["", "404", "terms", "privacy", "pages", ...auth, ...setup].includes(page);

const nav = [
  ["home", "Home"],
  ["latest", "Latest"],
  ["explore", "Explore"],
  ["saved", "Saved"],
  ["activity", "Agent activity"],
  ["notifications", "Notifications"],
];
function Avatar({ u }) {
  return (
    <Link to="profile" kind="avatar" aria-label="Open profile">
      {u.name
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((s) => s[0])
        .join("")
        .toUpperCase()}
    </Link>
  );
}
function Header({ u }) {
  const { page, active, editing } = useRoute();
  const inApp = isAppPage(page);
  const login = page === "login";
  return (
    <header>
      <div className="wrap bar">
        <Link to={inApp ? "home" : ""} kind="brand" aria-label="EPSTILE">
          epstil<span>e</span>.
        </Link>
        {inApp ? (
          <>
            <nav className="desktop">
              {nav.map(([p, l]) => (
                <Link
                  key={p}
                  aria-current={active(p) ? "page" : undefined}
                  kind={active(p) ? "chosen" : ""}
                  to={p}
                >
                  {l}
                </Link>
              ))}
            </nav>
            <nav className="small">
              <Link
                to="activity"
                aria-current={active("activity") ? "page" : undefined}
              >
                Agent
              </Link>
              <Link
                to="notifications"
                aria-current={active("notifications") ? "page" : undefined}
              >
                Alerts
              </Link>
            </nav>
            <Avatar u={u} />
          </>
        ) : page === "" ? (
          <nav>
            <Link to="login">Log in</Link>
            <Link kind="btn" to="register">
              Get started
            </Link>
          </nav>
        ) : auth.includes(page) ? (
          <nav>
            <span className="desktop">
              {login ? "New to EPSTILE?" : "Already registered?"}
            </span>
            <Link to={login ? "register" : "login"}>
              {login ? "Create account" : "Log in"}
            </Link>
          </nav>
        ) : setup.includes(page) ? (
          <Link to={editing ? "profile" : "home"}>
            {editing ? "Back to profile" : "Skip setup"}
          </Link>
        ) : (
          <Link to="">Back to start</Link>
        )}
      </div>
    </header>
  );
}
function Footer() {
  const { page, active } = useRoute();
  const inApp = isAppPage(page);
  return inApp ? (
    <nav className="bottom" aria-label="Main navigation">
      {[...nav.slice(0, 4), ["profile", "Profile"]].map(([p, l]) => (
        <Link
          key={p}
          to={p}
          aria-current={active(p) ? "page" : undefined}
          kind={active(p) ? "chosen" : ""}
        >
          {l}
        </Link>
      ))}
    </nav>
  ) : (
    <footer>
      <div className="wrap between">
        <Link to="privacy" />
        <Link to="pages">All screens</Link>
        <Link to="terms">Terms of use</Link>
      </div>
    </footer>
  );
}
function Landing() {
  const steps = [
    ["Pick your interests", "Follow topics and places."],
    ["Read your briefing", "See what changed and why."],
    ["Save stories", "Return to them at any time."],
  ];
  return (
    <main className="wrap landing">
      <section className="hero">
        <div className="stack intro">
          <small>Your daily edition　 /　 Powered by AI</small>
          <h1>
            The world,
            <br />
            in <em>your words.</em>
          </h1>
          <p>
            One personal news briefing, from the streets of your city to stories
            around the world.
          </p>
          <div className="row">
            <Link kind="btn" to="register">
              Get started
            </Link>
            <Link to="home">
              View demo <ArrowRight />
            </Link>
          </div>
        </div>
        <div
          className="orb"
          onPointerMove={(e) => {
            let a = e.currentTarget.getBoundingClientRect();
            e.currentTarget.style.setProperty(
              "--turn",
              ((e.clientX - a.left) / a.width - 0.5) * 28 + "deg",
            );
          }}
          onPointerLeave={(e) =>
            e.currentTarget.style.setProperty("--turn", "0deg")
          }
        >
          <img
            fetchPriority="high"
            src={img("orbit")}
            alt="An illustrated blue globe with orbiting lights"
          />
        </div>
      </section>
      <section className="how">
        <h2>How EPSTILE works</h2>
        <div className="steps">
          {steps.map(([a, b], i) => (
            <div key={a}>
              <small>0{i + 1}　/</small>
              <div>
                <h3>{a}</h3>
                <p>{b}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
function Input({ label, type = "text", ...props }) {
  const [show, set] = useState(false);
  return (
    <label>
      {label}
      <span className="input">
        <input type={show ? "text" : type} required {...props} />
        {type === "password" && (
          <button
            type="button"
            aria-label={show ? "Hide password" : "Show password"}
            onClick={() => set(!show)}
          >
            {show ? <EyeOff /> : <Eye />}
          </button>
        )}
      </span>
    </label>
  );
}
function Select({ label, options, value, change }) {
  return (
    <label>
      {label}
      <select value={value} onChange={(e) => change(e.target.value)}>
        {options.map((v) => (
          <option key={v}>{v}</option>
        ))}
      </select>
    </label>
  );
}
function Chips({ values, current, choose }) {
  return (
    <div className="chips">
      {values.map((v) => (
        <button
          key={v}
          type="button"
          aria-pressed={
            Array.isArray(current) ? current.includes(v) : v === current
          }
          onClick={() => choose(v)}
        >
          {v}
        </button>
      ))}
    </div>
  );
}
const illustrations = {
  login: ["orbit", "The daily edition", "Welcome back to your world."],
  register: ["city", "Your local edition", "It starts with where you are."],
  forgot: ["wind", "Account recovery", "A fresh start, one step away."],
  reset: ["solar", "Account access", "Ready for a new day."],
  verify: ["orbit", "Your account", "One last step before the news."],
  topics: ["orbit", "01 / Topics", "Start with curiosity."],
  interests: ["wind", "02 / Interests", "Follow the details."],
  location: ["city", "03 / Location", "Closer to home."],
  preferences: ["solar", "04 / Delivery", "Your morning, your way."],
};
function Split({ children }) {
  const { page } = useRoute();
  const [art, tag, copy] = illustrations[page];
  return (
    <main className={"wrap split " + (setup.includes(page) ? "setup" : "")}>
      <aside className={"poster " + art}>
        <img src={img(art)} alt="" />
        <div>
          <small>{tag}</small>
          <h2>{copy}</h2>
        </div>
      </aside>
      {children}
    </main>
  );
}
function Access({ u, save, notify }) {
  const { page, editing } = useRoute();
  const [error, set] = useState("");
  const [title, sub, action, next] = {
    login: [
      "Welcome back",
      "Log in to read your personal briefing.",
      "Log in",
      "home",
    ],
    register: [
      "Create an account",
      "Choose how you’ll sign in to EPSTILE.",
      "Create account",
      "verify",
    ],
    forgot: [
      "Forgot password?",
      "Enter your registered email to get a reset link.",
      "Send reset link",
      "reset",
    ],
    reset: [
      "Set a new password",
      "Use a password you haven’t used before.",
      "Save and log in",
      "login",
    ],
    verify: [
      "Verify your email",
      "Enter the demo code for " + u.email + ".",
      "Verify and continue",
      editing ? "delivery" : "topics",
    ],
  }[page];
  function submit(e) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    if (page === "reset" && data.get("password") !== data.get("confirm"))
      return set("Passwords do not match.");
    if (page === "verify" && data.get("code") !== "123456")
      return set("Enter the demo code 123456.");
    if (page === "register") {
      if (!data.get("name").trim()) return set("Enter a username.");
      save({ name: data.get("name").trim(), email: data.get("email") });
    }
    go(next);
  }
  return (
    <Split>
      <form className="stack" onSubmit={submit}>
        <small>
          {["register", "verify"].includes(page)
            ? "Create account"
            : "Account access"}
        </small>
        <h1>{title}</h1>
        <p>{sub}</p>
        <p className="note">
          {page === "verify"
            ? "Preview code: 123456. No email is sent."
            : "Frontend demo only. Use sample details and a test password."}
        </p>
        {page === "register" && (
          <Input
            label="Username"
            name="name"
            maxLength={36}
            placeholder="Choose a username"
          />
        )}
        {page === "login" && (
          <Input
            label="Username or email"
            name="username"
            placeholder="Enter your username or email"
            pattern=".*\S.*"
          />
        )}
        {["register", "forgot"].includes(page) && (
          <Input
            type="email"
            label="Email address"
            name="email"
            placeholder="you@example.com"
            maxLength={96}
          />
        )}
        {["register", "reset", "login"].includes(page) && (
          <Input
            label={page === "reset" ? "New password" : "Password"}
            type="password"
            name="password"
            autoComplete="off"
            minLength={8}
            placeholder="At least 8 characters"
          />
        )}
        {page === "reset" && (
          <Input
            label="Confirm password"
            name="confirm"
            type="password"
            autoComplete="off"
            placeholder="Repeat your password"
          />
        )}
        {page === "verify" && (
          <>
            <Input
              label="Verification code"
              name="code"
              inputMode="numeric"
              pattern="[0-9]{6}"
              maxLength={6}
              placeholder="123456"
            />
            <button
              type="button"
              onClick={() => notify("Use demo code 123456")}
            >
              Resend code
            </button>
          </>
        )}
        {page === "login" && <Link to="forgot">Forgot password?</Link>}
        {error && <p role="alert">{error}</p>}
        <button className="btn">{action}</button>
        {page === "login" ? (
          <Link to="home">Explore demo without login</Link>
        ) : (
          <Link
            to={
              page === "verify" ? (editing ? "delivery" : "register") : "login"
            }
          >
            {page === "verify" ? "Change email" : "Back to login"}
          </Link>
        )}
      </form>
    </Split>
  );
}
const zones = [
  ...new Set([
    "Asia/Kolkata",
    "UTC",
    ...(Intl.supportedValuesOf?.("timeZone") || []),
  ]),
];
function Schedule({ u, save }) {
  return (
    <>
      <Chips
        values={["Daily", "Weekly", "Off"]}
        current={u.frequency}
        choose={(frequency) => save({ frequency })}
      />
      {u.frequency !== "Off" && (
        <>
          {u.frequency === "Weekly" && (
            <Select
              label="Delivery day"
              options={[
                "Monday",
                "Tuesday",
                "Wednesday",
                "Thursday",
                "Friday",
                "Saturday",
                "Sunday",
              ]}
              value={u.day || "Monday"}
              change={(day) => save({ day })}
            />
          )}
          <Input
            label="Delivery time"
            type="time"
            value={u.time}
            onChange={(e) => save({ time: e.target.value })}
          />
          <Select
            label="Time zone"
            options={zones}
            value={u.zone}
            change={(zone) => save({ zone })}
          />
        </>
      )}
    </>
  );
}
function Setup({ u, save }) {
  const { page, editing } = useRoute();
  const [tag, set] = useState(""),
    i = setup.indexOf(page);
  const [title, sub] = [
    ["Choose your topics", "Pick the subjects you want to see in your feed."],
    [
      "Anything more specific?",
      "Follow people, places or keywords. You can change these later.",
    ],
    ["Where do you live?", "We’ll use your city to find local news."],
    [
      "Get a briefing by email?",
      "Choose when to receive a roundup of your favorite topics.",
    ],
  ][i];
  function add() {
    let value = tag.trim();
    if (value && !u.tags.includes(value)) save({ tags: [...u.tags, value] });
    set("");
  }
  return (
    <Split>
      <form
        className="stack"
        onSubmit={(e) => {
          e.preventDefault();
          if (i === 1 && tag.trim()) add();
          go(
            editing && i !== 0
              ? "profile"
              : i === 3
                ? "home"
                : setup[i + 1] + (editing ? "?edit=1" : ""),
          );
        }}
      >
        <small>Set up your feed　 /　 {i + 1} of 4</small>
        <div className="progress">
          {setup.map((s, j) => (
            <span key={s} className={j <= i ? "done" : ""} />
          ))}
        </div>
        <h1>{title}</h1>
        <p>{sub}</p>
        {i === 0 && (
          <Chips
            values={topics}
            current={u.topics}
            choose={(t) => save({ topics: toggle(u.topics, t) })}
          />
        )}
        {i === 1 && (
          <>
            <div className="join">
              <input
                placeholder="Add an interest"
                maxLength={35}
                aria-label="Add an interest"
                value={tag}
                onChange={(e) => set(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    add();
                  }
                }}
              />
              <button className="alt" type="button" onClick={add}>
                Add
              </button>
            </div>
            <div className="chips">
              {u.tags.map((t) => (
                <button
                  type="button"
                  key={t}
                  onClick={() => save({ tags: toggle(u.tags, t) })}
                >
                  {t} ×
                </button>
              ))}
            </div>
          </>
        )}
        {i === 2 &&
          ["country", "state", "city"].map((k) => (
            <Input
              key={k}
              label={k[0].toUpperCase() + k.slice(1)}
              value={u[k]}
              maxLength={38}
              pattern=".*\S.*"
              onChange={(e) => save({ [k]: e.target.value })}
            />
          ))}
        {i === 3 && (
          <>
            <Schedule u={u} save={save} />
            <button
              type="button"
              onClick={() => {
                save({ frequency: "Off" });
                go("home");
              }}
            >
              Continue without email
            </button>
          </>
        )}
        <div className="between">
          <Link kind="alt" to={editing ? "profile" : setup[i - 1] || "verify"}>
            Back
          </Link>
          <button className="btn">
            {editing && i !== 0
              ? "Save"
              : i === 3
                ? "Finish setup"
                : "Continue"}
          </button>
        </div>
      </form>
    </Split>
  );
}
function Row({ title, sub, to, action, onClick }) {
  const content = (
    <>
      <div>
        <h3>{title}</h3>
        <p>{sub}</p>
      </div>
      {action && <span>{action}</span>}
    </>
  );
  return to ? (
    <Link kind="item" to={to} onClick={onClick}>
      {content}
    </Link>
  ) : (
    <div className="item">{content}</div>
  );
}
const article = (s) => "article?id=" + s.id;
function Save({ s, u, save, notify }) {
  const on = u.saved.includes(s.id);
  return (
    <button
      className="round"
      aria-label={on ? "Remove bookmark" : "Save article"}
      aria-pressed={on}
      onClick={() => {
        save({ saved: toggle(u.saved, s.id) });
        notify(on ? "Removed from saved" : "Article saved");
      }}
    >
      {on ? <BookmarkCheck /> : <Bookmark />}
    </button>
  );
}
function Story({ s, reason, ...props }) {
  return (
    <div className="story">
      <Link kind="storyBody" to={article(s)}>
        <img src={img(s.art)} alt="" />
        <div>
          <small>
            {s.category}
            {s.id === 0
              ? "　/　Updated"
              : !props.u.read.includes(s.id)
                ? "　/　New"
                : ""}
          </small>
          <h3>{s.title}</h3>
          <p>
            {s.source} · {s.age} ago
          </p>
          {reason && <span>{reason}</span>}
        </div>
      </Link>
      <Save s={s} {...props} />
    </div>
  );
}
const reason = (s, u) =>
  s.topic === "Local"
    ? "Near Vijayawada"
    : u.feedback[s.id] === 1
      ? "You liked this story"
      : u.topics.includes(s.topic)
        ? "Because you follow " + s.topic
        : "Selected for your edition";
function Home(props) {
  const { u } = props,
    feed = ranked(u),
    lead = feed[0];
  const greeting =
    new Date().getHours() < 12
      ? "morning"
      : new Date().getHours() < 17
        ? "afternoon"
        : "evening";
  return (
    <>
      <small>
        {dateLabel({ weekday: "long", day: "numeric", month: "long" })}　 /　{" "}
        {u.city}
      </small>
      <h1>
        Good {greeting}, <em>{u.name.split(" ")[0]}</em>
      </h1>
      <section className="panel briefing">
        <div className="stack">
          <small>AI daily briefing　 /　 Preview</small>
          <h2>
            {lead.id === 0
              ? "A closer look at heat in Indian cities"
              : lead.title}
          </h2>
          <p>
            {lead.id === 0 && feed[1].id === 1
              ? "New satellite maps show where heat lingers after sunset. In Vijayawada, electric buses are reaching more commuters."
              : lead.summary}
          </p>
          <div className="row">
            <Link to={article(lead)}>Read top story</Link>
            <Link to="activity">How it was picked</Link>
          </div>
        </div>
        <img src={img(lead.art)} alt="" />
      </section>
      <div className="between">
        <h2>For you</h2>
        <Link to="latest">
          Latest news <ArrowRight />
        </Link>
      </div>
      <div>
        {feed.slice(0, 2).map((s) => (
          <Story key={s.id} s={s} reason={reason(s, u)} {...props} />
        ))}
      </div>
    </>
  );
}
function Feed(props) {
  const { page, params } = useRoute();
  const { u } = props,
    saved = page === "saved",
    explore = page === "explore";
  // Restore search, category and pagination when returning from an article.
  const previous = history.state?.feed;
  const [q, set] = useState(previous?.q ?? params.get("q") ?? ""),
    [filter, pick] = useState(previous?.filter ?? "All"),
    [limit, more] = useState(previous?.limit ?? 3),
    [tick, refresh] = useState(0);
  useEffect(() => {
    history.replaceState({ ...history.state, feed: { q, filter, limit } }, "");
  }, [q, filter, limit]);
  useEffect(() => {
    if (page !== "latest") return;
    let id = setInterval(() => refresh((x) => x + 1), 60000);
    return () => clearInterval(id);
  }, []);
  const all = saved ? u.saved.map((i) => stories[i]).filter(Boolean) : stories;
  const list = all.filter(
    (s) =>
      (filter === "All" ||
        (filter === "Read"
          ? u.read.includes(s.id)
          : filter === "Unread"
            ? !u.read.includes(s.id)
            : [s.topic, s.category].includes(filter))) &&
      [s.title, s.source, s.topic, s.category, s.summary]
        .join(" ")
        .toLowerCase()
        .includes(q.toLowerCase().trim()),
  );
  return (
    <>
      <h1>{pages[page]}</h1>
      {saved ? (
        <p>{u.saved.length} saved for later</p>
      ) : (
        <>
          {!explore && (
            <p>
              Sample edition ·{" "}
              {tick ? "Checked for updates" : "Updated just now"}
            </p>
          )}
          <div className="search">
            <Search />
            <input
              type="search"
              aria-label="Search news"
              placeholder="Search headlines or publishers"
              value={q}
              onChange={(e) => set(e.target.value)}
            />
          </div>
        </>
      )}
      <Chips
        values={
          saved
            ? ["All", "Unread", "Read"]
            : explore
              ? ["All", ...new Set(stories.map((s) => s.topic))]
              : ["All", "Local", "World", "Science", "Energy", "Technology"]
        }
        current={filter}
        choose={(v) => {
          pick(v);
          more(3);
        }}
      />
      {explore && (
        <h3>
          {list.length} {list.length === 1 ? "story" : "stories"}{" "}
          {q ? "for “" + q + "”" : ""}
        </h3>
      )}
      <div>
        {list.slice(0, limit).map((s) => (
          <Story key={s.id} s={s} {...props} />
        ))}
      </div>
      {!list.length && (
        <div className="panel stack">
          <h2>
            {saved && !u.saved.length
              ? "No saved articles yet"
              : "No matching stories"}
          </h2>
          <button
            onClick={() => {
              set("");
              pick("All");
            }}
          >
            Reset filters
          </button>
        </div>
      )}
      <div className="between">
        {list.length > limit ? (
          <button className="alt" onClick={() => more(limit + 4)}>
            Show more
          </button>
        ) : (
          <Link to={explore ? "latest" : "explore"}>
            {explore ? "Latest news" : "Explore topics"}
          </Link>
        )}
        <Link to={saved ? "history" : "saved"} />
      </div>
      {explore && (
        <>
          <h3>Suggested searches</h3>
          <Chips
            values={["Satellite", "Vijayawada", "Solar", "Climate"]}
            current={q}
            choose={(v) => {
              pick("All");
              set(v === "Climate" ? "heat" : v);
            }}
          />
        </>
      )}
    </>
  );
}
function Article(props) {
  const { params } = useRoute();
  const { u, save, notify } = props,
    s = stories[Number(params.get("id") || 0)];
  useEffect(() => {
    if (s) save({ history: [s.id, ...u.history.filter((n) => n !== s.id)] });
  }, []);
  if (!s) return <Missing />;
  async function share() {
    try {
      if (navigator.share)
        await navigator.share({ title: s.title, url: location.href });
      else {
        await navigator.clipboard.writeText(location.href);
        notify("Story link copied");
      }
    } catch (e) {
      if (e.name !== "AbortError")
        window.prompt("Copy this article link", location.href);
    }
  }
  const read = u.read.includes(s.id);
  return (
    <>
      <small>
        {s.source}　 /　 {s.category}　 /　 {s.age} ago
      </small>
      <h1>{s.title}</h1>
      <div className="columns article">
        <section className="stack">
          <img className="cover" src={img(s.art)} alt="" />
          <p>{s.body}</p>
          <h2>What changed</h2>
          <p>{s.update}</p>
          <div className="row">
            <Save s={s} {...props} />
            <button className="alt" onClick={share}>
              <Share2 />
              Share
            </button>
            <a href={s.url} target="_blank" rel="noreferrer">
              Topic source <ExternalLink />
            </a>
          </div>
          <p className="fine">
            This is a sample article. The source link opens background
            information.
          </p>
        </section>
        <aside className="stack">
          <div className="panel stack">
            <small>AI summary　 /　 Preview</small>
            <p>{s.summary}</p>
          </div>
          <div className="chips">
            {[1, -1].map((f) => (
              <button
                key={f}
                aria-pressed={u.feedback[s.id] === f}
                onClick={() =>
                  save({
                    feedback: {
                      ...u.feedback,
                      [s.id]: u.feedback[s.id] === f ? 0 : f,
                    },
                  })
                }
              >
                {f === 1 ? (
                  <>
                    <ThumbsUp />
                    Like
                  </>
                ) : (
                  <>
                    <ThumbsDown />
                    Dislike
                  </>
                )}
              </button>
            ))}
            <button
              aria-pressed={read}
              onClick={() => save({ read: toggle(u.read, s.id) })}
            >
              {read ? (
                <>
                  <Check /> Read
                </>
              ) : (
                "Mark as read"
              )}
            </button>
          </div>
          <h2>Related stories</h2>
          {ranked(u)
            .filter((x) => x.id !== s.id)
            .slice(0, 2)
            .map((x) => (
              <Row key={x.id} title={x.title} sub={x.source} to={article(x)} />
            ))}
          <Link to="latest">All news</Link>
        </aside>
      </div>
    </>
  );
}
function Activity({ u }) {
  let lead = ranked(u)[0];
  return (
    <>
      <h1>Agent activity</h1>
      <p>Sample processing timeline · Morning edition</p>
      <div className="stats">
        {[
          ["128", "Collected"],
          ["96", "Analyzed"],
          ["12", "Selected"],
        ].map(([n, s]) => (
          <div key={s}>
            <h2>{n}</h2>
            <p>{s}</p>
          </div>
        ))}
      </div>
      <div className="columns">
        <div className="stack">
          <h2>Processing timeline</h2>
          {[
            "Collected news from 8 sources",
            "Removed 32 duplicate stories",
            "Ranked articles by relevance",
            "Generated your briefing",
            u.frequency === "Off" ? "Email disabled" : "Prepared email preview",
          ].map((el, i) => (
            <div className="log" key={el}>
              <strong>
                {["07:20", "07:22", "07:25", "07:27", "07:30"][i]}
              </strong>
              {el}
            </div>
          ))}
          <div className="graph" aria-hidden="true">
            {Array.from({ length: 40 }, (_, i) => (
              <i
                key={i}
                style={{ height: 18 + Math.abs(Math.sin(i * 1.8)) * 75 + "%" }}
              />
            ))}
          </div>
        </div>
        <aside className="stack">
          <section className="panel stack">
            <small>Recommendation evidence</small>
            <h3>{lead.title}</h3>
            <p>
              {reason(lead, u)}. Your topics, interests and ratings affect your
              feed.
            </p>
            <Link to={article(lead)}>Read article</Link>
          </section>
          <Link to="notifications">View notifications</Link>
          <Link to="deliveries">Email history</Link>
        </aside>
      </div>
    </>
  );
}
function Notifications({ u, save }) {
  const [f, pick] = useState("All");
  const data = [
    ["Your briefing is ready", "Today at 07:27", "home"],
    ["Heat map story updated", "New nighttime data added", "article?id=0"],
    ["Weekly email preview", "Monday at 07:30", "preview"],
    ["12 stories selected", "See how your feed was prepared", "activity"],
  ];
  const visible = data
    .map(([t, s, p], i) => ({ t, s, p, i }))
    .filter(
      (x) =>
        f === "All" ||
        (f === "Unread" ? !u.alerts.includes(x.i) : [0, 2].includes(x.i)),
    );
  return (
    <>
      <h1>Notifications</h1>
      <Chips
        values={["All", "Unread", "Briefings"]}
        current={f}
        choose={pick}
      />
      <small>Recent updates</small>
      {visible.map(({ t, s, p, i }) => (
        <Row
          key={i}
          title={t}
          sub={s}
          action={u.alerts.includes(i) ? "Read" : "New"}
          to={p}
          onClick={() => save({ alerts: [...new Set([...u.alerts, i])] })}
        />
      ))}
      {!visible.length && <p>You’re all caught up.</p>}
      <div className="between">
        <button onClick={() => save({ alerts: [0, 1, 2, 3] })}>
          Mark all as read
        </button>
        <Link to="delivery">Manage email preferences</Link>
      </div>
    </>
  );
}
function Profile({ u, save, notify, logout }) {
  const [open, set] = useState(false);
  return (
    <>
      <h1>Profile & settings</h1>
      <div className="row identity">
        <Avatar u={u} />
        <div>
          <h3>{u.name}</h3>
          <p>{u.email}</p>
        </div>
        <button onClick={() => set(!open)}>
          {open ? "Cancel" : "Edit profile"}
        </button>
      </div>
      {open && (
        <form
          className="stack panel"
          onSubmit={(e) => {
            e.preventDefault();
            let a = new FormData(e.currentTarget);
            const name = a.get("name").trim();
            if (!name) return notify("Enter your name");
            save({ name, email: a.get("email") });
            set(false);
          }}
        >
          <Input
            label="Display name"
            defaultValue={u.name}
            name="name"
            maxLength={36}
          />
          <Input
            label="Email"
            type="email"
            defaultValue={u.email}
            name="email"
            maxLength={96}
          />
          <button className="btn">Save profile</button>
        </form>
      )}
      <div>
        <Row
          title="Location"
          sub={[u.city, u.state, u.country].join(", ")}
          action="Edit"
          to="location?edit=1"
        />
        <Row
          title="News preferences"
          sub={[...u.topics, ...u.tags].join(", ") || "All topics"}
          action="Edit"
          to="topics?edit=1"
        />
        <Row
          title="Reading history & stats"
          sub={u.history.length + " stories opened"}
          action="Open"
          to="history"
        />
        <Row
          title="Saved articles"
          sub={u.saved.length + " bookmarks"}
          action="View"
          to="saved"
        />
        <Row
          title="Email delivery"
          sub={u.frequency + (u.frequency === "Off" ? "" : " at " + u.time)}
          action="Manage"
          to="delivery"
        />
      </div>
      <div className="row">
        <h3>Theme</h3>
        <Chips
          values={["Light", "Mint", "Sky"]}
          current={u.theme}
          choose={(theme) => save({ theme })}
        />
      </div>
      <div className="between">
        <Link to="forgot">Change password</Link>
        <Link to="pages">All screens</Link>
        <button
          onClick={() => {
            try {
              localStorage.removeItem("epstile-demo");
            } catch {}
            logout();
          }}
        >
          Log out
        </button>
      </div>
    </>
  );
}
function Delivery({ u, save, notify }) {
  const [draft, setDraft] = useState(u);
  const update = (obj) => setDraft((d) => ({ ...d, ...obj }));
  const commit = () =>
    save({
      email: draft.email,
      time: draft.time,
      day: draft.day,
      frequency: draft.frequency,
      zone: draft.zone,
      emailTopics: draft.emailTopics,
    });
  return (
    <>
      <h1>Email delivery</h1>
      <p>Preview only. No emails will be sent.</p>
      <form
        className="columns"
        onSubmit={(e) => {
          e.preventDefault();
          commit();
          notify("Preferences saved on this device");
        }}
      >
        <section className="stack">
          <Input
            label="Email address"
            type="email"
            value={draft.email}
            onChange={(e) => update({ email: e.target.value })}
          />
          <button
            type="button"
            onClick={(e) => {
              if (e.currentTarget.form.reportValidity()) {
                commit();
                go("verify?edit=1");
              }
            }}
          >
            Verify demo address
          </button>
          <Schedule u={draft} save={update} />
        </section>
        <section className="stack">
          <h3>Briefing topics</h3>
          <Chips
            values={topics}
            current={draft.emailTopics}
            choose={(v) =>
              update({ emailTopics: toggle(draft.emailTopics, v) })
            }
          />
          <button
            type="button"
            className="alt"
            onClick={(e) => {
              if (!e.currentTarget.form.reportValidity()) return;
              commit();
              go("preview");
            }}
          >
            Preview briefing
          </button>
          <button className="btn">Save preferences</button>
          <div className="between">
            <Link to="deliveries" />
            <button
              type="button"
              onClick={() => {
                update({ frequency: "Off" });
                save({ frequency: "Off" });
                notify("Email delivery disabled");
              }}
            >
              Unsubscribe
            </button>
          </div>
          <Link to="profile">Back to profile</Link>
        </section>
      </form>
    </>
  );
}
function Preview({ u }) {
  const list = ranked(u)
    .filter((x) => !u.emailTopics.length || u.emailTopics.includes(x.topic))
    .slice(0, 2);
  return (
    <>
      <h1>Briefing preview</h1>
      <div className="panel stack">
        <small>EPSTILE　 /　 The morning edition</small>
        <img className="banner" src={img("city")} alt="" />
        <h2>Your {dateLabel({ weekday: "long" })} briefing</h2>
        <p>
          Good morning, {u.name.split(" ")[0]}. Here’s what’s new in your
          topics.
        </p>
        {list.map((s) => (
          <Row
            key={s.id}
            title={s.title}
            sub={s.summary}
            to={article(s)}
            action="Read"
          />
        ))}
        <Link to="delivery">Manage subscription</Link>
      </div>
      <Link kind="alt" to="delivery">
        Back to settings
      </Link>
    </>
  );
}
function Deliveries({ u }) {
  const [f, pick] = useState("All");
  const log = [
    ["Today", u.frequency === "Off" ? "Off" : "Scheduled"],
    ["Yesterday", "Delivered"],
    ["2 days ago", "Delivered"],
    ["3 days ago", "Failed"],
  ];
  return (
    <>
      <h1>Delivery history</h1>
      <p>Sample log for {u.email} · No messages sent</p>
      <Chips
        values={["All", "Delivered", "Failed"]}
        current={f}
        choose={pick}
      />
      {log
        .filter((x) => f === "All" || x[1] === f)
        .map(([d, s]) => (
          <Row
            key={d}
            title={d + " / Morning edition"}
            sub={u.time + " · " + u.zone}
            action={s}
            to={s === "Delivered" ? "preview" : null}
          />
        ))}
      <Link to="delivery">Email delivery settings</Link>
    </>
  );
}
function History(props) {
  let { u, save } = props;
  return (
    <>
      <h1>Reading history</h1>
      <div className="panel stack">
        <small>Your reading activity</small>
        <h2>
          {u.history.length} opened · {u.read.length} marked as read
        </h2>
        <p>{u.saved.length} saved for later</p>
      </div>
      {u.history.map((id) => (
        <Story key={id} {...props} s={stories[id]} />
      ))}
      {!u.history.length ? (
        <p>Open a story to start your reading history.</p>
      ) : (
        <button onClick={() => save({ history: [], read: [] })}>
          Clear reading history
        </button>
      )}
      <Link to="profile">Back to profile</Link>
    </>
  );
}
function Policy() {
  const { page } = useRoute();
  const privacy = page === "privacy";
  const lines = privacy
    ? [
        [
          "What stays on this device",
          "This frontend preview saves your demo profile, topics, history and preferences in your browser. Passwords and verification codes are never stored.",
        ],
        [
          "Personalization",
          "Reading feedback and selected interests change the order of the sample stories.",
        ],
        [
          "Your choices",
          "Clear reading history or use Log out in Profile to reset all demo data.",
        ],
      ]
    : [
        [
          "Using EPSTILE",
          "This is a student project preview. Use sample details only.",
        ],
        [
          "Publisher content",
          "Stories and publisher names are illustrative. External links offer more context and do not verify these sample articles.",
        ],
        [
          "AI summaries",
          "The briefing and activity timeline use simulated data. No live AI, account or email service is connected.",
        ],
      ];
  return (
    <main className="wrap narrow stack">
      <img className="banner" alt="" src={img(privacy ? "wind" : "solar")} />
      <small>EPSTILE　 /　 Frontend preview</small>
      <h1>{pages[page]}</h1>
      {lines.map(([a, b]) => (
        <Row key={a} title={a} sub={b} />
      ))}
      <Link to={privacy ? "terms" : "privacy"} />
    </main>
  );
}
function Missing() {
  return (
    <section className="wrap narrow stack">
      <img className="lost" src={img("orbit")} alt="" />
      <small>Error 404</small>
      <h1>We can’t find that page.</h1>
      <p>The link may have changed or the story may no longer be available.</p>
      <Link kind="btn" to="">
        Back to EPSTILE
      </Link>
    </section>
  );
}
function Directory() {
  return (
    <main className="wrap stack">
      <small>EPSTILE　 /　 Frontend preview</small>
      <h1>All screens</h1>
      <p>
        Open any screen with sample data. Account, AI and email services are
        simulated.
      </p>
      <div className="directory">
        {Object.entries(pages)
          .filter(([p]) => p !== "pages")
          .sort(([a], [b]) => (a === "404" ? 1 : b === "404" ? -1 : 0))
          .map(([p, t], i) => (
            <Link key={p} to={p}>
              <small>{String(i + 1).padStart(2, "0")}</small>
              {t}
              <ArrowRight />
            </Link>
          ))}
      </div>
    </main>
  );
}
const views = {
  home: Home,
  latest: Feed,
  explore: Feed,
  article: Article,
  saved: Feed,
  activity: Activity,
  notifications: Notifications,
  profile: Profile,
  delivery: Delivery,
  preview: Preview,
  deliveries: Deliveries,
  history: History,
  privacy: Policy,
  terms: Policy,
  pages: Directory,
  "": Landing,
  404: Missing,
};
function App() {
  const { page, url } = useRoute();
  const inApp = isAppPage(page);
  const [u, set] = useState(() => {
    try {
      return {
        ...defaults,
        ...JSON.parse(localStorage.getItem("epstile-demo")),
      };
    } catch {
      return defaults;
    }
  });
  const [msg, notify] = useState("");
  useEffect(() => {
    if (!msg) return;
    let id = setTimeout(() => notify(""), 2800);
    return () => clearTimeout(id);
  }, [msg]);
  function save(changes) {
    const next = { ...u, ...changes };
    set(next);
    try {
      localStorage.setItem("epstile-demo", JSON.stringify(next));
    } catch {
      notify("Storage unavailable. Changes may not persist.");
    }
  }
  const Screen = auth.includes(page)
    ? Access
    : setup.includes(page)
      ? Setup
      : views[page] || Missing;
  function logout() {
    set(defaults);
    notify("");
    go("");
  }
  const content = <Screen key={url} {...{ u, save, notify, logout }} />;
  return (
    <div className="shell" data-theme={u.theme}>
      <Header u={u} />
      <div className="page-view">
        {inApp ? (
          <main data-page={page} className="wrap stack feed">
            {content}
          </main>
        ) : (
          content
        )}
      </div>
      <Footer />
      {msg && (
        <div className="toast" role="status">
          {msg}
        </div>
      )}
    </div>
  );
}
createRoot(document.getElementById("root")).render(
  <Router>
    <App />
  </Router>,
);
