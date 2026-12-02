/** Pages shown full-screen, without the site header and footer. */
export const NO_CHROME_PATHS = new Set(["/auth"]);

export const hidesChrome = (path: string | null) => path !== null && NO_CHROME_PATHS.has(path);
