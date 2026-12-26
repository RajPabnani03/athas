import { describe, expect, it } from "vite-plus/test";
import { matchesSearchQuery, scoreSearchQuery } from "@/utils/search-match";

describe("matchesSearchQuery", () => {
  it("matches across separators", () => {
    expect(matchesSearchQuery("prepush", ["pre-push"])).toBe(true);
    expect(matchesSearchQuery("pre-push", ["pre push"])).toBe(true);
    expect(matchesSearchQuery("pre push", ["prePush"])).toBe(true);
  });

  it("matches case and accent insensitive text", () => {
    expect(matchesSearchQuery("istanbul", ["Istanbul"])).toBe(true);
  });

  it("ignores missing candidate values", () => {
    expect(matchesSearchQuery("athas", [undefined, "Athas", null])).toBe(true);
    expect(matchesSearchQuery("github", [undefined, null])).toBe(false);
  });

  it("matches non-Latin queries instead of treating them as empty", () => {
    expect(matchesSearchQuery("привет", ["hello"])).toBe(false);
    expect(matchesSearchQuery("привет", ["привет.ts"])).toBe(true);
    expect(matchesSearchQuery("测试", ["测试文件"])).toBe(true);
    expect(matchesSearchQuery("テスト", ["src/テスト.ts"])).toBe(true);
    expect(scoreSearchQuery("тест", [{ value: "тестовый файл" }])).toBeGreaterThan(0);
  });

  it("scores weighted matches across separators", () => {
    expect(
      scoreSearchQuery("prepush", [
        { value: "pre-push", weight: 10 },
        { value: "hooks", weight: 1 },
      ]),
    ).toBe(10);
  });
});
