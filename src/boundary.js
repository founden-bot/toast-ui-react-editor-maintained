"use client";
/**
 * What a Server Component of Next.js gets. It asks for this package by name again, so that the server's part and the
 * browser's part are each looked up in their own place. Without this file the browser would get the server's empty place.
 */
export { Editor, Viewer } from "toast-ui-react-editor-maintained";
