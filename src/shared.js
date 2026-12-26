export const EVENTS = /^on[A-Z][a-zA-Z]+/;
export const eventOf = (prop) => prop[2].toLowerCase() + prop.slice(3);
/** Props that belong to this component and not to the editor's options. */
export const OWN = ["editImage", "uploadImage", "className", "style", "id"];
