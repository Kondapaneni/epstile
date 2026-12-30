import {
  createContext,
  useContext,
  useLayoutEffect,
  useSyncExternalStore,
} from "react";
import pages from "./pages.json";

const Route = createContext(null);
export const useRoute = () => useContext(Route);
const currentURL = () => location.pathname + location.search;

function subscribe(listener) {
  window.addEventListener("popstate", listener);
  window.addEventListener("epstile:navigate", listener);
  return () => {
    window.removeEventListener("popstate", listener);
    window.removeEventListener("epstile:navigate", listener);
  };
}

function href(to) {
  const [route, query] = to.split("?");
  return "/" + (route ? route + "/" : "") + (query ? "?" + query : "");
}

export function go(to) {
  const url = href(to);
  if (url === currentURL()) {
    window.scrollTo(0, 0);
    return;
  }
  history.replaceState({ ...history.state, scrollY: window.scrollY }, "");
  history.pushState(null, "", url);
  window.dispatchEvent(new Event("epstile:navigate"));
}

export function Router({ children }) {
  const url = useSyncExternalStore(subscribe, currentURL);
  const path = location.pathname.replace(/^\/+|\/+$/g, "");
  const page = Object.hasOwn(pages, path) ? path : "404";
  const params = new URLSearchParams(location.search);
  const editing = params.get("edit") === "1";
  const active = (target) =>
    target === page ||
    (target === "profile" &&
      ["delivery", "preview", "deliveries", "history"].includes(page));

  useLayoutEffect(() => {
    document.title = pages[page] + " · EPSTILE";
    const heading = document.querySelector("h1");
    if (heading) {
      heading.tabIndex = -1;
      heading.focus({ preventScroll: true });
    }
    window.scrollTo(0, history.state?.scrollY ?? 0);
  }, [url]);

  return (
    <Route.Provider value={{ url, page, params, editing, active }}>
      {children}
    </Route.Provider>
  );
}

export function Link({ to, children, kind = "", onClick, ...props }) {
  function navigate(event) {
    onClick?.(event);
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.altKey ||
      event.ctrlKey ||
      event.metaKey ||
      event.shiftKey ||
      props.target ||
      props.download != null
    )
      return;
    event.preventDefault();
    go(to);
  }
  return (
    <a href={href(to)} className={kind} onClick={navigate} {...props}>
      {children || pages[to]}
    </a>
  );
}
