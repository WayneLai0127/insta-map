/**
 * Groups `<folder><post id>/<file>` keys by exact post id. Other keys, such as
 * folder markers and nested files, are left out.
 */
export const groupKeysByPostId = (keys: string[], folder: string) => {
  const keysByPostId = new Map<number, string[]>();
  for (const key of keys) {
    if (!key.startsWith(folder)) continue;
    const id = /^([1-9]\d*)\/[^/]+$/.exec(key.slice(folder.length))?.[1];
    if (!id) continue;
    const group = keysByPostId.get(Number(id));
    if (group) group.push(key);
    else keysByPostId.set(Number(id), [key]);
  }
  return keysByPostId;
};
