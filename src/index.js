"use client";
import * as React from "react";
import ToastEditor from "@toast-ui/editor";
import ToastViewer from "@toast-ui/editor/viewer";
import { EVENTS, eventOf, OWN } from "./shared.js";

const asText = (blob) => new Promise((resolve, reject) => {
  const reader = new FileReader();
  reader.onload = () => resolve(reader.result);
  reader.onerror = () => reject(reader.error);
  reader.readAsDataURL(blob);
});

/** What the editor and the viewer have in common: one instance, made on mount, taken away on unmount. */
class Host extends React.Component {
  constructor(props) {
    super(props);
    this.rootEl = React.createRef();
    this.instance = null;
    this.names = new Set();
  }

  componentDidMount() {
    const options = {}, events = {};
    for (const [name, value] of Object.entries(this.props)) if (!EVENTS.test(name) && !OWN.includes(name)) options[name] = value;
    for (const name of Object.keys(this.props)) if (EVENTS.test(name) && this.props[name]) { this.names.add(name); events[eventOf(name)] = this.caller(name); }
    this.instance = this.make({ el: this.rootEl.current, ...options, events });
  }

  /** Handlers may be new functions at every render: the editor keeps one listener for each, which calls the latest. */
  caller(name) {
    return (...args) => { const handler = this.props[name]; return handler ? handler(...args) : undefined; };
  }

  componentDidUpdate(before) {
    for (const name of Object.keys(this.props)) if (EVENTS.test(name) && this.props[name] && !this.names.has(name)) { this.names.add(name); this.instance.on(eventOf(name), this.caller(name)); }
    this.changed(before);
  }

  changed() {}

  componentWillUnmount() {
    const instance = this.instance;
    this.instance = null;
    this.names.clear();
    if (instance) instance.destroy();
  }

  getInstance() { return this.instance; }

  getRootElement() { return this.rootEl.current; }

  render() {
    const { className, style, id } = this.props;
    return React.createElement("div", { ref: this.rootEl, className, style, id });
  }
}

export class Editor extends Host {
  make(options) {
    const hooks = { ...options.hooks };
    if (!hooks.addImageBlobHook && (this.props.editImage || this.props.uploadImage)) hooks.addImageBlobHook = (picture, insert) => { this.picture(picture, insert); };
    const editor = new ToastEditor({ ...options, hooks }), clean = options.customHTMLSanitizer;
    // The editor uses your cleaner for its text. Here it also goes over what is given to setHTML().
    if (clean) { const setHTML = editor.setHTML.bind(editor); editor.setHTML = (html = "", ...rest) => setHTML(clean(html), ...rest); }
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
}

export class Viewer extends Host {
  make(options) { return new ToastViewer(options); }
}
