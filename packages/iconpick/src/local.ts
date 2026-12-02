/**
 * Loaders for icon data installed in the project. Empty here: the iconpick bundler plugin
 * (`iconpick/plugin`) replaces this module with the sets it finds; the rest load from the CDN.
 */
export const localSets: Record<string, () => Promise<unknown>> = {};
export const localTags: Record<string, () => Promise<unknown>> = {};
