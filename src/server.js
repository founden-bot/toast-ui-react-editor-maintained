"use client";
import * as React from "react";

/** What a server draws: the empty place. The editor needs a browser and is made there. */
class Place extends React.Component {
  getInstance() { return null; }
  getRootElement() { return null; }
  render() {
    const { className, style, id } = this.props;
    return React.createElement("div", { className, style, id });
  }
}
export class Editor extends Place {}
export class Viewer extends Place {}
