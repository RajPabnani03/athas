import { describe, expect, it } from "vite-plus/test";
import { createPathFilterPredicate, matchesPathFilters } from "../utils/path-filters";

describe("global search path filters", () => {
  it("matches any include pattern and rejects excluded paths", () => {
    const matches = createPathFilterPredicate(
      "/project",
      "src/**/*.ts, tests/**/*.tsx",
      "fixtures, *.generated.ts",
    );

    expect(matches("/project/src/features/search/index.ts")).toBe(true);
    expect(matches("/project/tests/search/index.test.tsx")).toBe(true);
    expect(matches("/project/src/fixtures/index.ts")).toBe(false);
    expect(matches("/project/src/types.generated.ts")).toBe(false);
    expect(matches("/project/README.md")).toBe(false);
  });

  it("treats plain filters as case-insensitive path fragments", () => {
    expect(matchesPathFilters("/project/SRC/Search/File.ts", "/project", "search", "")).toBe(true);
    expect(matchesPathFilters("/project/src/file.ts", "/project", "", "SRC")).toBe(false);
  });

  it("supports newline-separated filters", () => {
    const matches = createPathFilterPredicate("/project", "*.rs\n*.toml", "target");

    expect(matches("/project/src/main.rs")).toBe(true);
    expect(matches("/project/Cargo.toml")).toBe(true);
    expect(matches("/project/target/generated.rs")).toBe(false);
  });

  it("matches zero directory segments for a double-star glob", () => {
    expect(matchesPathFilters("/project/src/index.ts", "/project", "src/**/*.ts", "")).toBe(true);
    expect(
      matchesPathFilters("/project/src/features/index.ts", "/project", "src/**/*.ts", ""),
    ).toBe(true);
    expect(matchesPathFilters("/project/tests/index.ts", "/project", "src/**/*.ts", "")).toBe(
      false,
    );
  });

  it("resolves paths against secondary workspace roots", () => {
    const matches = createPathFilterPredicate("/project-a", "src/**/*.ts", "**/fixtures/**", [
      "/project-a",
      "/project-b",
    ]);

    expect(matches("/project-a/src/nested/file.ts")).toBe(true);
    expect(matches("/project-b/src/nested/file.ts")).toBe(true);
    expect(matches("/project-b/fixtures/nested/file.ts")).toBe(false);
    expect(matches("/project-b/nested/file.md")).toBe(false);
  });

  it("anchors glob patterns so extensions do not match prefixes", () => {
    expect(matchesPathFilters("/project/src/types.generated.ts", "/project", "", "*.ts")).toBe(
      false,
    );
    expect(matchesPathFilters("/project/src/types.generated.tsx", "/project", "", "*.ts")).toBe(
      true,
    );
    expect(matchesPathFilters("/project/src/main.rs", "/project", "**/*.rs", "")).toBe(true);
    expect(matchesPathFilters("/project/src/main.rss", "/project", "**/*.rs", "")).toBe(false);
  });
});
