import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';

interface RouteEntry {
  pathname: string;
  search: string;
}

interface RouterContextValue {
  pathname: string;
  search: string;
  canGoBack: boolean;
  previousPath: string | null;
  navigate: (to: string, options?: { replace?: boolean }) => void;
  goBack: (fallback?: string) => void;
  getSearchParam: (key: string) => string | null;
}

const RouterContext = createContext<RouterContextValue | null>(null);

function readLocation(): RouteEntry {
  try {
    const rawPath = window.location.pathname || '/';
    const pathname = rawPath === '/index.html' ? '/' : rawPath;
    return {
      pathname,
      search: window.location.search || '',
    };
  } catch {
    return { pathname: '/', search: '' };
  }
}

export function RouterProvider({ children }: { children: ReactNode }) {
  const [loc, setLoc] = useState<RouteEntry>(() => readLocation());
  const [historyStack, setHistoryStack] = useState<RouteEntry[]>([]);
  const locRef = useRef<RouteEntry>(loc);

  useEffect(() => {
    locRef.current = loc;
  }, [loc]);

  useEffect(() => {
    const handlePopState = () => {
      const next = readLocation();
      setHistoryStack((stack) => (stack.length > 0 ? stack.slice(0, -1) : []));
      setLoc(next);
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigate = useCallback((to: string, options?: { replace?: boolean }) => {
    let baseOrigin = 'https://kora.local';
    try {
      if (window.location.origin && window.location.origin !== 'null') {
        baseOrigin = window.location.origin;
      }
    } catch {
      // Fallback base for URL parsing only.
    }

    const url = new URL(to, baseOrigin);
    const nextPathname = url.pathname || '/';
    const nextSearch = url.search || '';
    const nextHref = `${nextPathname}${nextSearch}${url.hash}`;

    const prev = locRef.current;
    const isSameEntry =
      prev.pathname === nextPathname && prev.search === nextSearch;

    try {
      const currentHref = `${window.location.pathname}${window.location.search}${window.location.hash}`;
      if (nextHref !== currentHref) {
        if (options?.replace) {
          window.history.replaceState({}, '', nextHref);
        } else {
          window.history.pushState({}, '', nextHref);
        }
      }
    } catch {
      // Ignore history API restrictions in sandboxed frames.
    }

    if (!options?.replace && !isSameEntry) {
      setHistoryStack((stack) => [...stack.slice(-24), prev]);
    }

    setLoc({ pathname: nextPathname, search: nextSearch });

    if (url.hash) {
      const target = document.getElementById(url.hash.slice(1));
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        return;
      }
    }
    try {
      window.scrollTo({ top: 0, behavior: 'auto' });
    } catch {
      // Ignore scroll errors.
    }
  }, []);

  const goBack = useCallback(
    (fallback = '/') => {
      const prev = historyStack[historyStack.length - 1];
      if (prev) {
        const nextHref = `${prev.pathname}${prev.search}`;
        setHistoryStack((stack) => stack.slice(0, -1));
        try {
          window.history.replaceState({}, '', nextHref);
        } catch {
          // Ignore sandboxed history errors.
        }
        setLoc(prev);
        try {
          window.scrollTo({ top: 0, behavior: 'auto' });
        } catch {
          // Ignore scroll errors.
        }
        return;
      }
      navigate(fallback, { replace: true });
    },
    [historyStack, navigate]
  );

  const getSearchParam = useCallback(
    (key: string) => new URLSearchParams(loc.search).get(key),
    [loc.search]
  );

  const previousPath =
    historyStack.length > 0
      ? historyStack[historyStack.length - 1].pathname
      : null;

  return (
    <RouterContext.Provider
      value={{
        pathname: loc.pathname,
        search: loc.search,
        canGoBack: historyStack.length > 0,
        previousPath,
        navigate,
        goBack,
        getSearchParam,
      }}
    >
      {children}
    </RouterContext.Provider>
  );
}

export function useRouter(): RouterContextValue {
  const ctx = useContext(RouterContext);
  if (!ctx) throw new Error('useRouter must be used inside RouterProvider');
  return ctx;
}

export function Link({
  to,
  children,
  className,
  onClick,
  ...rest
}: Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> & { to: string }) {
  const { navigate } = useRouter();
  return (
    <a
      href={to}
      className={className}
      onClick={(event) => {
        if (onClick) onClick(event);
        if (
          event.defaultPrevented ||
          event.metaKey ||
          event.ctrlKey ||
          event.shiftKey ||
          event.altKey ||
          event.button !== 0
        ) {
          return;
        }
        event.preventDefault();
        navigate(to);
      }}
      {...rest}
    >
      {children}
    </a>
  );
}
