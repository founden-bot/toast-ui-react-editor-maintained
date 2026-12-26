"use client";
"use client";

// src/index.js
import * as React from "react";
import ToastEditor from "@toast-ui/editor";
import ToastViewer from "@toast-ui/editor/viewer";

// src/shared.js
var EVENTS = /^on[A-Z][a-zA-Z]+/;
var eventOf = (prop) => prop[2].toLowerCase() + prop.slice(3);
var OWN = ["editImage", "uploadImage", "className", "style", "id"];

// src/index.js
var asText = (blob) => new Promise((resolve, reject) => {
  const reader = new FileReader();
  reader.onload = () => resolve(reader.result);
  reader.onerror = () => reject(reader.error);
  reader.readAsDataURL(blob);
});
var Host = class extends React.Component {
  constructor(props) {
    super(props);
    this.rootEl = React.createRef();
    this.instance = null;
    this.names = /* @__PURE__ */ new Set();
  }
  componentDidMount() {
    const options = {}, events = {};
    for (const [name, value] of Object.entries(this.props)) if (!EVENTS.test(name) && !OWN.includes(name)) options[name] = value;
    for (const name of Object.keys(this.props)) if (EVENTS.test(name) && this.props[name]) {
      this.names.add(name);
      events[eventOf(name)] = this.caller(name);
    }
    this.instance = this.make({ el: this.rootEl.current, ...options, events });
  }
  /** Handlers may be new functions at every render: the editor keeps one listener for each, which calls the latest. */
  caller(name) {
    return (...args) => {
      const handler = this.props[name];
      return handler ? handler(...args) : void 0;
    };
  }
  componentDidUpdate(before) {
    for (const name of Object.keys(this.props)) if (EVENTS.test(name) && this.props[name] && !this.names.has(name)) {
      this.names.add(name);
      this.instance.on(eventOf(name), this.caller(name));
    }
    this.changed(before);
  }
  changed() {
  }
  componentWillUnmount() {
    const instance = this.instance;
    this.instance = null;
    this.names.clear();
    if (instance) instance.destroy();
  }
  getInstance() {
    return this.instance;
  }
  getRootElement() {
    return this.rootEl.current;
  }
  render() {
    const { className, style, id } = this.props;
    return React.createElement("div", { ref: this.rootEl, className, style, id });
  }
};
var Editor = class extends Host {
  make(options) {
    const hooks = { ...options.hooks };
    if (!hooks.addImageBlobHook && (this.props.editImage || this.props.uploadImage)) hooks.addImageBlobHook = (picture, insert) => {
      this.picture(picture, insert);
    };
    const editor = new ToastEditor({ ...options, hooks }), clean = options.customHTMLSanitizer;
    if (clean) {
      const setHTML = editor.setHTML.bind(editor);
      editor.setHTML = (html = "", ...rest) => setHTML(clean(html), ...rest);
    }
    return editor;
  }
  async picture(picture, insert) {
    const { editImage, uploadImage } = this.props;
    let finished = picture;
    if (editImage) {
      const result = await editImage(picture);
      if (!result) return;
      finished = result.blob || result;
    }
    const address = uploadImage ? await uploadImage(finished) : await asText(finished);
    if (address) insert(address, (picture.name || "image").replace(/\.[a-z0-9]+$/i, ""));
  }
  changed(before) {
    const { height, previewStyle } = this.props;
    if (height && height !== before.height) this.instance.setHeight(height);
    if (previewStyle && previewStyle !== before.previewStyle) this.instance.changePreviewStyle(previewStyle);
  }
};
var Viewer = class extends Host {
  make(options) {
    return new ToastViewer(options);
  }
};
export {
  Editor,
  Viewer
};
