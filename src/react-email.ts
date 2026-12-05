import type { JsxEmailElement, RenderedEmailContent } from "./jsx-email";

/**
 * A React element such as `<WelcomeEmail name={name} />`. Typed by shape so
 * the package's types don't require React for callers who never render JSX.
 */
export type ReactEmailElement = JsxEmailElement;

interface ReactEmailRenderer {
  render(
    element: ReactEmailElement,
    options?: { plainText?: boolean },
  ): Promise<string>;
}

export async function loadReactEmail(): Promise<ReactEmailRenderer> {
  try {
    return (await import("@react-email/render")) as ReactEmailRenderer;
  } catch (error) {
    throw new Error(
      "Rendering React Email needs the @react-email/render package. Install it with: npm install @react-email/render react react-dom",
      { cause: error },
    );
  }
}

/**
 * Renders a React Email component to the HTML and plain text Segmentflow
 * sends, as Resend's SDK does. Variables are the component's props.
 */
export async function renderReactEmail(
  element: ReactEmailElement,
): Promise<RenderedEmailContent> {
  const { render } = await loadReactEmail();
  const [html, text] = await Promise.all([
    render(element),
    render(element, { plainText: true }),
  ]);
  return { type: "rendered", renderer: "react-email", html, text };
}
