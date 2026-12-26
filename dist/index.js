"use client";
"use client";
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/index.js
var index_exports = {};
__export(index_exports, {
  Editor: () => Editor,
  Viewer: () => Viewer
});
module.exports = __toCommonJS(index_exports);
var React = __toESM(require("react"));
var import_editor = __toESM(require("@toast-ui/editor"));
var import_viewer = __toESM(require("@toast-ui/editor/viewer"));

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
    const editor = new import_editor.default({ ...options, hooks }), clean = options.customHTMLSanitizer;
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
    return new import_viewer.default(options);
  }
};
