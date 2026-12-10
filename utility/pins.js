// A pin file (or a settings backup's pins) is a plain array of pin entries. Anything else (a dashboard config, some other
// json) is rejected rather than wiping the user's pins with garbage. A pin's url is a site path, never another site.
export const isValidPins = (data) => Array.isArray(data)
  && data.every((page) => page && typeof page.name === 'string' && typeof page.url === 'string'
    && page.url.startsWith('/') && !page.url.startsWith('//'));
