import { describe, expect, it } from "vite-plus/test";
import { evaluateWhenClause } from "../utils/context";

describe("evaluateWhenClause", () => {
  it("evaluates equality and inequality against boolean literals", () => {
    expect(evaluateWhenClause("editorFocus == true", { editorFocus: true })).toBe(true);
    expect(evaluateWhenClause("editorFocus == true", { editorFocus: false })).toBe(false);
    expect(evaluateWhenClause("editorFocus == false", { editorFocus: false })).toBe(true);
    expect(evaluateWhenClause("editorFocus == false", { editorFocus: true })).toBe(false);
    expect(evaluateWhenClause("vimMode != true", { vimMode: false })).toBe(true);
    expect(evaluateWhenClause("vimMode != true", { vimMode: true })).toBe(false);
  });

  it("keeps operator precedence with comparisons and grouping", () => {
    expect(
      evaluateWhenClause("editorFocus == false && terminalFocus", {
        editorFocus: true,
        terminalFocus: true,
      }),
    ).toBe(false);
    expect(
      evaluateWhenClause("editorFocus || terminalFocus == true", {
        editorFocus: false,
        terminalFocus: true,
      }),
    ).toBe(true);
    expect(evaluateWhenClause("!(editorFocus == false)", { editorFocus: true })).toBe(true);
    expect(evaluateWhenClause("!editorFocus == true", { editorFocus: false })).toBe(true);
    expect(
      evaluateWhenClause("hasSelection != false && !vimMode", {
        hasSelection: true,
        vimMode: false,
      }),
    ).toBe(true);
    expect(
      evaluateWhenClause("hasSelection != false && !vimMode", {
        hasSelection: true,
        vimMode: true,
      }),
    ).toBe(false);
  });

  it("treats missing context keys as false", () => {
    expect(evaluateWhenClause("editorFocus", {})).toBe(false);
    expect(evaluateWhenClause("!editorFocus", {})).toBe(true);
    expect(evaluateWhenClause("editorFocus == false", {})).toBe(true);
  });
});
