// Build-time renderer: scripts/prerender.mjs calls render(url) for every
// route so each page ships its real content as HTML (crawlers, link
// previews and first paint don't wait for JavaScript).
import {StrictMode} from "react";
import {renderToString} from "react-dom/server";
import {StaticRouter} from "react-router";
import App from "./App.jsx";

export function render(url) {
  return renderToString(
    <StrictMode>
      <StaticRouter location={url}>
        <App />
      </StaticRouter>
    </StrictMode>
  );
}
