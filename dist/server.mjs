"use client";
"use client";

// src/server.js
import * as React from "react";
var Place = class extends React.Component {
  getInstance() {
    return null;
  }
  getRootElement() {
    return null;
  }
  render() {
    const { className, style, id } = this.props;
    return React.createElement("div", { className, style, id });
  }
};
var Editor = class extends Place {
};
var Viewer = class extends Place {
};
export {
  Editor,
  Viewer
};
