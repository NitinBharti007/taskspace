import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Button } from "./Button";
import { Feedback } from "./Feedback";
import { TextField } from "./TextField";

describe("shared accessible UI primitives", () => {
  it("defaults buttons to non-submit and preserves native disabled state", () => {
    const markup = renderToStaticMarkup(createElement(Button, { disabled: true }, "Retry"));
    expect(markup).toContain('type="button"');
    expect(markup).toContain('disabled=""');
    expect(renderToStaticMarkup(createElement(Button, { type: "submit" }))).toContain('type="submit"');
  });

  it("associates a visible label and validation error with the input", () => {
    const markup = renderToStaticMarkup(createElement(TextField, {
      id: "title", label: "New task title", error: "Required", "aria-describedby": "hint",
    }));
    expect(markup).toContain('for="title"');
    expect(markup).toContain('id="title"');
    expect(markup).toContain('aria-invalid="true"');
    expect(markup).toContain('aria-describedby="hint title-error"');
    expect(markup).toContain('id="title-error"');
    expect(markup).toContain('role="alert"');
  });

  it("announces success without using an urgent alert", () => {
    expect(renderToStaticMarkup(<Feedback kind="success">Saved</Feedback>))
      .toContain('role="status"');
  });
});
