import * as React from "react";
import { annotate } from "snapapp-annotate";
import { Editor, Viewer } from "wrapper";
import "@toast-ui/editor/dist/toastui-editor.css";

const strict = !location.search.includes("plain");
window.log = []; window.uploads = 0;
// Counts what stays behind: the editor listens on the document while it lives. React's own `selectionchange` stays by design.
const add = document.addEventListener.bind(document), remove = document.removeEventListener.bind(document); window.left = [];
document.addEventListener = (type, ...a) => { if (type !== "selectionchange") window.left.push(type); add(type, ...a); };
document.removeEventListener = (type, ...a) => { const i = window.left.indexOf(type); if (i >= 0) window.left.splice(i, 1); remove(type, ...a); };
function App() {
  const ref = React.useRef(null), [n, setN] = React.useState(1), [shown, show] = React.useState(true), [mode, setMode] = React.useState("annotate");
  Object.assign(window, { ref, setN, show, setMode });
  const upload = async (blob) => { window.uploads++; window.last = blob; return "/up/" + window.uploads; };
  return <><Editor key={mode} ref={ref} height={n > 1 ? "520px" : "400px"} previewStyle={n > 2 ? "vertical" : "tab"} initialEditType="markdown" initialValue="hello"
    className="mine" editImage={mode === "annotate" ? (p) => annotate(p) : undefined} uploadImage={mode === "base64" ? undefined : upload}
    hooks={mode === "own" ? { addImageBlobHook: (b, cb) => cb("/own", "own") } : undefined}
    customHTMLSanitizer={mode === "clean" ? (html) => html.replace(/ on[a-z]+="[^"]*"/g, "") : undefined}
    onChange={() => window.log.push("change" + n)} onLoad={() => window.log.push("load")} style={{ display: shown ? "" : "none" }} />{shown && <Viewer initialValue="**bold**" />}</>;
}
const tree = (on) => on ? (strict ? <React.StrictMode><App /></React.StrictMode> : <App />) : null;
window.start = (dom, client) => { const place = document.getElementById("root"); if (client) { const r = client.createRoot(place); r.render(tree(true)); window.stop = () => r.render(tree(false)); } else { dom.render(tree(true), place); window.stop = () => dom.unmountComponentAtNode(place); } };
