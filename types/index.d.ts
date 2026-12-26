import { Component, CSSProperties } from "react";
import ToastEditor, { EditorOptions, ViewerOptions } from "./editor/index";
import ToastViewer from "./editor/toastui-editor-viewer";
import { EventMap } from "./editor/editor";

export interface EventMapping {
  onLoad: EventMap["load"];
  onChange: EventMap["change"];
  onCaretChange: EventMap["caretChange"];
  onFocus: EventMap["focus"];
  onBlur: EventMap["blur"];
  onKeydown: EventMap["keydown"];
  onKeyup: EventMap["keyup"];
  onBeforePreviewRender: EventMap["beforePreviewRender"];
  onBeforeConvertWysiwygToMarkdown: EventMap["beforeConvertWysiwygToMarkdown"];
}
export type EventNames = keyof EventMapping;

interface PlaceProps { className?: string; style?: CSSProperties; id?: string }

export type EditorProps = Omit<EditorOptions, "el"> & Partial<EventMapping> & PlaceProps & {
  /** Runs on every picture that is pasted, dropped or chosen. Give back the picture to add, or null to add nothing. `annotate` of snapapp-annotate fits as it is. */
  editImage?: (picture: Blob) => Promise<Blob | { blob: Blob } | null>;
  /** Sends a picture to your server and gives back its address. Without it the picture goes into the text as base64. */
  uploadImage?: (picture: Blob) => Promise<string>;
};
export type ViewerProps = Omit<ViewerOptions, "el"> & Partial<EventMapping> & PlaceProps;

export class Editor extends Component<EditorProps> {
  getInstance(): ToastEditor;
  getRootElement(): HTMLElement;
}
export class Viewer extends Component<ViewerProps> {
  getInstance(): ToastViewer;
  getRootElement(): HTMLElement;
}
