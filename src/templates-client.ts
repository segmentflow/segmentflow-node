import type * as Segmentflow from "./generated/api/index";
import { TemplatesClient as GeneratedTemplatesClient } from "./generated/api/resources/templates/client/Client";
import type * as core from "./generated/core/index";
import { SegmentflowError } from "./generated/errors/index";
import { loadJsxEmail, type JsxEmailElement } from "./jsx-email";
import {
  containsEncodedPlaceholder,
  isPlaceholderPath,
  placeholder,
  scanPlaceholders,
  variableForBroken,
} from "./placeholders";
import { loadReactEmail, type ReactEmailElement } from "./react-email";
import { SDK_VERSION } from "./version";

type UploadRequest = Segmentflow.UploadTemplatesRequest;
type UploadResponse = Segmentflow.UploadTemplatesResponse;
type UploadOptions = GeneratedTemplatesClient.RequestOptions;

export const SDK_NAME = "@segmentflow/node";

/** Options for one variable of an Uploaded Template. */
export interface TemplateVariableOptions {
  /** Used when a send leaves the variable out. Without one, the variable is required. */
  fallback?: string;
  /** Shown in previews and test emails instead of a real value. */
  sample?: string;
  /** The value (a password-reset link, say) is not kept after the email is sent. */
  sensitive?: boolean;
}

/**
 * Marks a value each send fills in: `data("orderNumber")` returns the
 * placeholder `{{data.orderNumber}}`, which `emails.send({ templateKey, data })`
 * replaces with `data.orderNumber`. Nested values use dots: `data("order.total")`.
 */
export type TemplateData = (
  name: string,
  options?: TemplateVariableOptions,
) => string;

export interface TemplateUploadHelpers {
  data: TemplateData;
}

export interface UploadComponentRequest<Element> {
  /** The Template Key you send it by: `emails.send({ templateKey })`. */
  templateKey: string;
  name: string;
  purpose: UploadRequest["purpose"];
  /** The subject line; a function receives `data` for subjects such as `Order {{data.orderNumber}}`. */
  subject: string | ((helpers: TemplateUploadHelpers) => string);
  /** Defaults to `en-US`. */
  language?: string;
  /** The component's source file, so Members can find it in your repository. */
  file?: string;
  /** Returns the component with `data(...)` placeholders as its props. */
  render: (helpers: TemplateUploadHelpers) => Element | Promise<Element>;
  /** Receives warnings, such as a variable that didn't appear. Defaults to `console.warn`. */
  onWarning?: (message: string) => void;
}

export type UploadJsxEmailRequest = UploadComponentRequest<JsxEmailElement>;
export type UploadReactEmailRequest = UploadComponentRequest<ReactEmailElement>;

type ComponentRenderer = "jsx-email" | "react-email";

const RENDERERS: Record<
  ComponentRenderer,
  {
    render(element: JsxEmailElement): Promise<string>;
    sendMethod: string;
  }
> = {
  "jsx-email": {
    render: async (element) => (await loadJsxEmail()).render(element),
    sendMethod: "emails.sendJsxEmail",
  },
  "react-email": {
    render: async (element) => (await loadReactEmail()).render(element),
    sendMethod: "emails.sendReactEmail",
  },
};

function mergeVariable(
  name: string,
  prior: TemplateVariableOptions | undefined,
  options: TemplateVariableOptions,
): TemplateVariableOptions {
  const merged: TemplateVariableOptions = { ...prior };
  for (const key of ["fallback", "sample", "sensitive"] as const) {
    const value = options[key];
    if (value === undefined) continue;
    if (merged[key] !== undefined && merged[key] !== value) {
      throw new SegmentflowError({
        message: `data("${name}") is used twice with different ${key} values. Give each variable one ${key}.`,
      });
    }
    Object.assign(merged, { [key]: value });
  }
  return merged;
}

/** The version of an installed package, when Node.js can tell. */
function installedVersion(packageName: string): string | undefined {
  try {
    const runtime = globalThis.process;
    if (typeof runtime?.getBuiltinModule !== "function") return undefined;
    const { createRequire } = runtime.getBuiltinModule("node:module");
    const { readFileSync } = runtime.getBuiltinModule("node:fs");
    const entry = createRequire(`${runtime.cwd()}/`)
      .resolve(packageName)
      .replaceAll("\\", "/");
    const marker = `node_modules/${packageName}/`;
    const at = entry.lastIndexOf(marker);
    if (at === -1) return undefined;
    const manifest: unknown = JSON.parse(
      readFileSync(`${entry.slice(0, at + marker.length)}package.json`, "utf8"),
    );
    const version =
      typeof manifest === "object" && manifest !== null
        ? (manifest as { version?: unknown }).version
        : undefined;
    return typeof version === "string" ? version : undefined;
  } catch {
    return undefined;
  }
}

const RENDERER_PACKAGES: Record<ComponentRenderer, string> = {
  "jsx-email": "jsx-email",
  "react-email": "@react-email/render",
};

/**
 * Templates. `uploadJsxEmail` and `uploadReactEmail` render your component
 * on your server and save it as an Uploaded Template; `upload` saves
 * ready-made HTML. Send any of them with `emails.send({ templateKey, data })`.
 */
export class TemplatesClient extends GeneratedTemplatesClient {
  /**
   * Renders a jsx-email component locally and uploads it as an Uploaded
   * Template. Mark per-send values with `data(...)`:
   *
   * ```tsx
   * await segmentflow.templates.uploadJsxEmail({
   *   templateKey: "order-shipped",
   *   name: "Order shipped",
   *   purpose: "Transactional",
   *   subject: ({ data }) => `Order ${data("orderNumber")} is on its way`,
   *   file: "emails/order-shipped.tsx",
   *   render: ({ data }) => (
   *     <OrderShipped
   *       firstName={data("firstName", { fallback: "there", sample: "Ada" })}
   *       orderNumber={data("orderNumber", { sample: "1042" })}
   *     />
   *   ),
   * });
   * ```
   */
  public uploadJsxEmail(
    request: UploadJsxEmailRequest,
    requestOptions?: UploadOptions,
  ): Promise<UploadResponse> {
    return this.uploadComponent("jsx-email", request, requestOptions);
  }

  /** Renders a React Email component locally and uploads it; see `uploadJsxEmail`. */
  public uploadReactEmail(
    request: UploadReactEmailRequest,
    requestOptions?: UploadOptions,
  ): Promise<UploadResponse> {
    return this.uploadComponent("react-email", request, requestOptions);
  }

  private async uploadComponent(
    renderer: ComponentRenderer,
    request: UploadComponentRequest<JsxEmailElement>,
    requestOptions?: UploadOptions,
  ): Promise<UploadResponse> {
    const variables = new Map<string, TemplateVariableOptions>();
    const data: TemplateData = (name, options = {}) => {
      if (!isPlaceholderPath(name)) {
        throw new SegmentflowError({
          message: `data("${name}"): a variable name is one or more identifiers joined by dots, such as orderNumber or order.total.`,
        });
      }
      variables.set(name, mergeVariable(name, variables.get(name), options));
      return placeholder(name);
    };
    const helpers: TemplateUploadHelpers = { data };
    const subject =
      typeof request.subject === "function"
        ? request.subject(helpers)
        : request.subject;
    const element = await request.render(helpers);
    const html = await RENDERERS[renderer].render(element);

    const names = [...variables.keys()];
    const found = new Set<string>();
    const problems: string[] = [];
    for (const content of [subject, html]) {
      const scan = scanPlaceholders(content);
      for (const path of scan.paths) found.add(path);
      for (const broken of scan.broken) {
        const name = variableForBroken(broken, names);
        problems.push(
          name
            ? `The component changed the placeholder for data("${name}"): the email has "${broken}" instead of "${placeholder(name)}". A prop the component transforms (upper-cases, cuts short or formats) can't be a variable; render that email per send with ${RENDERERS[renderer].sendMethod} instead.`
            : `The email has "${broken}", which looks like a placeholder but isn't one. Write placeholders exactly as {{data.<path>}}.`,
        );
      }
    }
    const warnings: string[] = [];
    for (const name of names) {
      if (found.has(name)) continue;
      if (containsEncodedPlaceholder(html, name)) {
        problems.push(
          `The component encoded the placeholder for data("${name}") (as in a URL query string). Pass the whole link as one variable instead.`,
        );
        continue;
      }
      warnings.push(
        `data("${name}") doesn't appear in the rendered email (a condition may have hidden it), so it was left out of the upload.`,
      );
    }
    if (problems.length > 0) {
      throw new SegmentflowError({
        message: `Can't upload "${request.templateKey}": ${problems.join(" ")}`,
      });
    }
    const warn = request.onWarning ?? ((message) => console.warn(message));
    for (const warning of warnings) warn(`Segmentflow: ${warning}`);

    const uploadedVariables = Object.fromEntries(
      names
        .filter((name) => found.has(name))
        .map((name) => [name, variables.get(name) ?? {}] as const)
        .filter(([, options]) => Object.keys(options).length > 0),
    );
    const rendererVersion = installedVersion(RENDERER_PACKAGES[renderer]);
    return this.upload(
      {
        templateKey: request.templateKey,
        name: request.name,
        purpose: request.purpose,
        subject,
        ...(request.language ? { language: request.language } : {}),
        html,
        ...(Object.keys(uploadedVariables).length > 0
          ? { variables: uploadedVariables }
          : {}),
        source: {
          renderer,
          ...(rendererVersion ? { rendererVersion } : {}),
          sdkName: SDK_NAME,
          sdkVersion: SDK_VERSION,
          ...(request.file ? { fileName: request.file } : {}),
        },
      },
      requestOptions,
    );
  }

  /**
   * Uploads ready-made HTML with `{{data.<path>}}` placeholders. The SDK
   * fills in its own name and version as the source when you pass none.
   */
  public override upload(
    request: UploadRequest,
    requestOptions?: UploadOptions,
  ): core.HttpResponsePromise<UploadResponse> {
    return super.upload(
      {
        ...request,
        source: {
          renderer: "html",
          sdkName: SDK_NAME,
          sdkVersion: SDK_VERSION,
          ...request.source,
        },
      },
      requestOptions,
    );
  }
}
