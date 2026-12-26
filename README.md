# toast-ui-react-editor-maintained

**[TOAST UI Editor](https://github.com/nhn/tui.editor) in React 17, 18 and 19 and in Next.js**, with the same components and props as `@toast-ui/react-editor`. NHN archived that package in November 2026. It asks for React 17, so npm refuses it in a newer app.

## Replace @toast-ui/react-editor

Change one line in `package.json`. Your imports stay as they are:

```json
"dependencies": {
  "@toast-ui/react-editor": "npm:toast-ui-react-editor-maintained@^3.3.0"
}
```

Then run your install. If you had `--legacy-peer-deps` or an `overrides` entry for this package only, take it out.

## Start new

```sh
npm install toast-ui-react-editor-maintained
```

```jsx
import { useRef } from "react";
import { Editor } from "toast-ui-react-editor-maintained";
import "@toast-ui/editor/dist/toastui-editor.css";

function Text() {
  const ref = useRef(null);
  return (
    <Editor
      ref={ref}
      height="400px"
      initialEditType="wysiwyg"
      initialValue="Hello"
      onChange={() => console.log(ref.current.getInstance().getMarkdown())}
    />
  );
}
```

`Viewer` is there too. Every option of the editor is a prop and every event is `on` plus its name, as before.

## What is different

- **It installs** next to React 18 and 19.
- **Next.js needs no `dynamic(..., { ssr: false })`.** The original stops a build with "Element is not defined". Here a server draws the empty place and the browser puts the editor in it. It also works straight from a Server Component, as long as you give it no functions there, such as `onChange`.
- **It cleans up.** The original never takes its editor away. In our test each closed editor left 3 listeners on the page in React 17, and 6 in StrictMode in React 18 and 19. Now it is 0.
- **TypeScript checks your props.** With `"moduleResolution": "bundler"`, the types of the original are not found and everything becomes `any`.
- `className`, `style` and `id` go on the element around the editor.

The editor inside is NHN's own `@toast-ui/editor`, which this package installs. Its faults are still its faults.

## Pictures

Without anything, a pasted screenshot goes into the text as base64. Give `uploadImage` and only its address does:

```jsx
<Editor uploadImage={async (picture) => {
  const response = await fetch("/api/images", { method: "POST", headers: { "content-type": picture.type }, body: picture });
  return (await response.json()).url;
}} />
```

With `editImage`, people can change a picture before it is added. It gets the picture and gives back another one, or `null` to add nothing. [SnapApp Annotate](https://github.com/founden-bot/snapapp-annotate) fits as it is, for arrows, text, numbered steps, crop, and covering a name or a card number:

```sh
npm install snapapp-annotate
```

```jsx
import { annotate } from "snapapp-annotate";

<Editor editImage={(picture) => annotate(picture)} uploadImage={upload} />
```

![A pasted screenshot open in SnapApp Annotate, with a red arrow on it](https://raw.githubusercontent.com/founden-bot/snapapp-annotate/main/docs/toast-ui-editor.png)

SnapApp Annotate is free with a small mark, or [paid once without it](https://snapapp.im/annotate#license). This package is free and works without it. If you set `hooks.addImageBlobHook` yourself, yours is used and these two props are not.

## Text written by other people

The editor has DOMPurify 2.3.3 of 2021 built into its file, to take scripts out of HTML. That is why `npm audit` warns, and an `overrides` entry for `dompurify` silences the warning without changing the editor. Give it the current one instead:

```sh
npm install dompurify
```

```jsx
import DOMPurify from "dompurify";

const clean = (html) => DOMPurify.sanitize(html);

<Editor customHTMLSanitizer={clean} />
<Viewer customHTMLSanitizer={clean} />
```

In this package your cleaner also goes over what you give to `getInstance().setHTML()`. `usageStatistics={false}` stops the editor from telling Google Analytics on which site it runs.

## The color plugin

`@toast-ui/editor-plugin-color-syntax` needs `tui-color-picker.css`, and Next.js 16 and Vite 8 stop at that file with "Unexpected token Semicolon". [The fix](https://dev.to/snapapp/unexpected-token-semicolon-in-tui-color-pickercss-the-fix-for-nextjs-16-and-vite-8-4j1b).

## In tests

Vitest reads packages as a server does, so with jsdom it gets the empty place. Ask for the browser's part in `vitest.config.js`:

```js
export default {
  resolve: { conditions: ["browser"] },
  test: { server: { deps: { inline: [/react-editor/] } } },
};
```

## Tested

`node test/run.mjs` compares this package with the original in React 17.0, 18.3 and 19.3: one editor in StrictMode, events, height, preview style, refs, viewer, pictures, and what is left after closing. It was also run in a production build of Next.js 16.5.3.

MIT, as the original. Made by [SnapApp](https://snapapp.im), not connected with NHN Cloud.
