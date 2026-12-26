import { StrictMode, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { annotate } from "snapapp-annotate";
import { Editor, Viewer } from "@toast-ui/react-editor"; // npm:toast-ui-react-editor-maintained
import "@toast-ui/editor/dist/toastui-editor.css";

const start = "Paste a screenshot here, or drop a picture.";

/** Only the finished picture is uploaded, so nothing under a cover leaves the browser. */
async function upload(picture) {
  const response = await fetch("/api/images", { method: "POST", headers: { "content-type": picture.type }, body: picture });
  return (await response.json()).url;
}

function App() {
  const editor = useRef(null);
  const [text, setText] = useState(start);
  return (
    <main>
      <h1>TOAST UI Editor in React 19</h1>
      <p>Paste a screenshot, point at something, cover what is private, press Done.</p>
      <Editor
        ref={editor}
        height="400px"
        initialEditType="wysiwyg"
        initialValue={start}
        editImage={(picture) => annotate(picture, { tools: ["arrow", "box", "text", "step", "redact", "crop"] })}
        uploadImage={upload}
        onChange={() => setText(editor.current.getInstance().getMarkdown())}
      />
      <h2>What a reader sees</h2>
      <Viewer key={text} initialValue={text} />
    </main>
  );
}

createRoot(document.getElementById("root")).render(<StrictMode><App /></StrictMode>);
