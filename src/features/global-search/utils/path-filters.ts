import { getRelativePath, pathStartsWithRoot } from "@/utils/path-helpers";

function globToRegExp(glob: string): RegExp | null {
  const trimmed = glob.trim();
  if (!trimmed) return null;

  let source = "";
  for (let index = 0; index < trimmed.length; index++) {
    const char = trimmed[index];

    if (char === "*") {
      const isDoubleStar = trimmed[index + 1] === "*";
      if (isDoubleStar && trimmed[index + 2] === "/") {
        source += "(?:.*/)?";
        index += 2;
      } else if (isDoubleStar) {
        source += ".*";
        index += 1;
      } else {
        source += "[^/]*";
      }
    } else if (char === "?") {
      source += "[^/]";
    } else {
      source += char.replace(/[|\\{}()[\]^$+?.]/g, "\\$&");
    }
  }

  const prefix = trimmed.includes("/") ? "" : "(?:.*/)?";

  try {
    return new RegExp(`^${prefix}${source}$`, "i");
  } catch {
    return null;
  }
}

function splitGlobQuery(query: string): string[] {
  return query
    .split(/[,\n]/)
    .map((part) => part.trim())
    .filter(Boolean);
}

interface PathFilter {
  matcher: RegExp | null;
  fallback: string;
}

function compilePathFilters(query: string): PathFilter[] {
  return splitGlobQuery(query).map((glob) => ({
    matcher: /[*?]/.test(glob) ? globToRegExp(glob) : null,
    fallback: glob.toLowerCase(),
  }));
}

function pathMatchesAny(path: string, filters: PathFilter[]): boolean {
  const lowerPath = path.toLowerCase();
  for (const filter of filters) {
    if (filter.matcher ? filter.matcher.test(path) : lowerPath.includes(filter.fallback)) {
      return true;
    }
  }

  return false;
}

function resolveRelativePath(path: string, roots: readonly (string | null | undefined)[]): string {
  let matchingRoot: string | null = null;

  for (const root of roots) {
    if (!root || !pathStartsWithRoot(path, root)) continue;
    if (!matchingRoot || root.length > matchingRoot.length) {
      matchingRoot = root;
    }
  }

  return matchingRoot ? getRelativePath(path, matchingRoot) : path;
}

export function createPathFilterPredicate(
  rootFolderPath: string | null | undefined,
  includeQuery: string,
  excludeQuery: string,
  additionalRootFolderPaths: readonly (string | null | undefined)[] = [],
): (path: string) => boolean {
  const includeFilters = compilePathFilters(includeQuery);
  const excludeFilters = compilePathFilters(excludeQuery);

  if (includeFilters.length === 0 && excludeFilters.length === 0) {
    return () => true;
  }

  const roots = [rootFolderPath, ...additionalRootFolderPaths];

  return (path: string) => {
    const relativePath = resolveRelativePath(path, roots);

    if (includeFilters.length > 0 && !pathMatchesAny(relativePath, includeFilters)) {
      return false;
    }

    if (excludeFilters.length > 0 && pathMatchesAny(relativePath, excludeFilters)) {
      return false;
    }

    return true;
  };
}

export function matchesPathFilters(
  path: string,
  rootFolderPath: string | null | undefined,
  includeQuery: string,
  excludeQuery: string,
  additionalRootFolderPaths: readonly (string | null | undefined)[] = [],
): boolean {
  return createPathFilterPredicate(
    rootFolderPath,
    includeQuery,
    excludeQuery,
    additionalRootFolderPaths,
  )(path);
}
