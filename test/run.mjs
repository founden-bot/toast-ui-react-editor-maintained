// node test/run.mjs <folder with react, react-dom, this package, @toast-ui/react-editor and snapapp-annotate installed> [...more folders]
import { build } from "esbuild"; import { chromium } from "playwright"; import { readFileSync, existsSync } from "node:fs"; import path from "node:path";
const png = readFileSync(process.env.PICTURE).toString("base64"), b = await chromium.launch(); let failed = 0;
await Promise.all(process.argv.slice(2).flatMap((dir) => ["toast-ui-react-editor-maintained", "@toast-ui/react-editor"].map(async (wrapper) => {
  const ours = !wrapper.startsWith("@"), client = existsSync(path.join(dir, "node_modules/react-dom/client.js")), version = JSON.parse(readFileSync(path.join(dir, "node_modules/react/package.json"))).version;
  const out = await build({ stdin: { contents: readFileSync(path.join(import.meta.dirname, "page.jsx"), "utf8").replace('"wrapper"', JSON.stringify(wrapper)) + `\nimport * as dom from "react-dom";\n${client ? 'import * as client from "react-dom/client";' : "const client = null;"}\nwindow.start(dom, client);`, resolveDir: dir, loader: "jsx" }, bundle: true, write: false, outdir: "/o", format: "iife", jsx: "automatic", conditions: ["browser"], define: { "process.env.NODE_ENV": '"development"' }, logLevel: "error" });
  const js = out.outputFiles.find((f) => f.path.endsWith(".js")).text, css = out.outputFiles.find((f) => f.path.endsWith(".css")).text;
  const p = await (await b.newContext({ viewport: { width: 1100, height: 850 } })).newPage(), errors = []; p.setDefaultTimeout(6000); p.on("pageerror", (e) => errors.push(e.message.slice(0, 120))); p.on("console", (m) => m.type() === "error" && !/404|ReactDOM.render is no longer/.test(m.text()) && errors.push(m.text().slice(0, 160)));
  await p.route("**/*", (r) => { const u = new URL(r.request().url()).pathname; return u === "/" ? r.fulfill({ contentType: "text/html", body: '<!doctype html><link rel=stylesheet href=/c.css><div id=root></div><script src=/j.js></script>' }) : u === "/j.js" ? r.fulfill({ contentType: "text/javascript", body: js }) : u === "/c.css" ? r.fulfill({ contentType: "text/css", body: css }) : u.startsWith("/up/") ? r.fulfill({ contentType: "image/png", body: Buffer.from(png, "base64") }) : r.fulfill({ status: 404 }); });
  const results = []; const is = (what, ok, got) => { results.push(`${ok ? "ok" : "WRONG"} ${what}${ok ? "" : ` (${JSON.stringify(got)})`}`); if (!ok && ours) failed++; };
  try {
    await p.goto("http://x.test/"); await p.waitForSelector(".toastui-editor-defaultUI"); await p.waitForTimeout(400);
    const count = (s) => p.locator(s).count(), md = () => p.evaluate(() => ref.current.getInstance().getMarkdown());
    is("one editor in StrictMode", await count(".toastui-editor-defaultUI") === 1, await count(".toastui-editor-defaultUI"));
    await p.evaluate(() => { log.length = 0; ref.current.getInstance().insertText("A"); }); is("onChange once", (await p.evaluate(() => log.join())) === "change1", await p.evaluate(() => log.join()));
    await p.evaluate(() => setN(2)); await p.waitForTimeout(150); await p.evaluate(() => { log.length = 0; ref.current.getInstance().insertText("B"); }); is("the latest onChange", (await p.evaluate(() => log.join())) === "change2", await p.evaluate(() => log.join()));
    is("height follows", (await p.locator(".toastui-editor-defaultUI").evaluate((e) => e.parentElement.style.height || e.style.height)) === "520px" || (await p.locator(".mine, #root > div").first().boundingBox()).height > 500, "");
    await p.evaluate(() => setN(3)); await p.waitForTimeout(150); is("preview style follows", await count(".toastui-editor-md-vertical-style") === 1, "");
    is("getRootElement", await p.evaluate(() => ref.current.getRootElement().contains(document.querySelector(".toastui-editor-defaultUI"))), ""); is("viewer", (await p.locator("#root .toastui-editor-contents strong").last().innerText()) === "bold", "");
    const paste = () => p.evaluate(async (d) => { const bin = await (await fetch("data:image/png;base64," + d)).blob(), t = new DataTransfer(); t.items.add(new File([bin], "my shot.png", { type: "image/png" })); const i = ref.current.getInstance(); i.changeMode("wysiwyg"); document.querySelector(".toastui-editor-ww-container .ProseMirror").dispatchEvent(new ClipboardEvent("paste", { clipboardData: t, bubbles: true, cancelable: true })); }, png);
    if (ours) {
      await paste(); await p.getByRole("button", { name: "Done" }).click(); await p.waitForTimeout(700); is("pasted picture opens, is uploaded and added", /!\[my shot\]\(\/up\/1\)/.test(await md()), await md());
      await paste(); await p.getByRole("button", { name: "Cancel" }).click(); await p.waitForTimeout(400); is("Cancel adds nothing", !/up\/2/.test(await md()) && await p.evaluate(() => uploads) === 1, await md());
      await p.evaluate(() => setMode("upload")); await p.waitForTimeout(300); await paste(); await p.waitForTimeout(600); is("uploadImage alone", /\(\/up\/2\)/.test(await md()), await md());
      await p.evaluate(() => setMode("own")); await p.waitForTimeout(300); await paste(); await p.waitForTimeout(500); is("your own hook comes first", /!\[own\]\(\/own\)/.test(await md()) && await p.evaluate(() => uploads) === 2, await md());
      await p.evaluate(() => setMode("base64")); await p.waitForTimeout(300); await paste(); await p.waitForTimeout(600); is("neither: base64 as before", /\(data:image\/png;base64/.test(await md()), (await md()).slice(0, 80));
      await p.evaluate(() => setMode("clean")); await p.waitForTimeout(300); is("your cleaner goes over setHTML", await p.evaluate(async () => { window.ran = 0; ref.current.getInstance().setHTML('<p>x <img src="/none.png" onerror="ran=1"></p>'); await new Promise((r) => setTimeout(r, 400)); return !ran && ref.current.getInstance().getMarkdown().includes("x"); }), "");
      is("className and style", await count(".mine") === 1, "");
    }
    await p.evaluate(() => stop()); await p.waitForTimeout(300);
    is("nothing left behind on unmount", await p.evaluate(() => left.length) === 0, await p.evaluate(() => "listeners left on the document: " + left.join(" "))); is("no errors", !errors.length, errors);
  } catch (e) { results.push("STOPPED " + e.message.slice(0, 200)); if (ours) failed++; }
  console.log(`\nReact ${version}, ${wrapper}\n  ${results.join("\n  ")}`);
})));
await b.close(); process.exit(failed ? 1 : 0);
