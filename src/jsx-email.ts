import type * as Segmentflow from "./generated/api/index";

/**
 * A React element such as `<ReceiptEmail order={order} />`. Typed by shape so
 * the package's types don't require React for callers who never render JSX.
 */
export interface JsxEmailElement {
  key: unknown;
  props: unknown;
  type: unknown;
}

export type RenderedEmailContent = NonNullable<
  Segmentflow.SendEmailsRequest["content"]
>;

interface JsxEmailRenderer {
  render(component: JsxEmailElement): Promise<string>;
  renderPlainText(component: JsxEmailElement): Promise<string>;
}

export async function loadJsxEmail(): Promise<JsxEmailRenderer> {
  try {
    return await import("jsx-email");
  } catch (error) {
    throw new Error(
      "Rendering JSX email needs the jsx-email package. Install it with: npm install jsx-email react react-dom",
      { cause: error },
    );
  }
}

/**
 * Renders a jsx-email component to the HTML and plain text Segmentflow sends.
 * Variables are the component's props.
 */
export async function renderJsxEmail(
  element: JsxEmailElement,
): Promise<RenderedEmailContent> {
  const { render, renderPlainText } = await loadJsxEmail();
  const [html, text] = await Promise.all([
    render(element),
    renderPlainText(element),
  ]);
  return { type: "rendered", renderer: "jsx-email", html, text };
}
