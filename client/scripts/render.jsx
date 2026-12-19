import { PassThrough } from "node:stream";
import { renderToPipeableStream } from "react-dom/server";
import { StaticRouter } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";
import App from "../src/App";
import PageHead from "../src/components/PageHead";

export function render(path) {
  const context = {};
  // Rooms always start with a blank shell. Never render a session or a socket at build time.
  const content = path === "/room"
    ? <HelmetProvider context={context}><PageHead /></HelmetProvider>
    : <App helmetContext={context} />;
  return new Promise((resolve, reject) => {
    const stream = new PassThrough();
    let body = "";
    stream.setEncoding("utf8");
    stream.on("data", chunk => { body += chunk; });
    stream.on("error", reject);
    stream.on("end", () => {
      const { title, meta, link, script } = context.helmet;
      resolve({ head: [title, meta, link, script].map(tag => tag.toString()).join("\n"), body });
    });
    const result = renderToPipeableStream(<StaticRouter location={path}>{content}</StaticRouter>, {
      onAllReady() { result.pipe(stream); },
      onError: reject,
    });
  });
}
