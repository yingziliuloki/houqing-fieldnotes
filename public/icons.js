const paths = {
  chart: '<path d="M3 3v17h18M6 14l4-4 4 2 6-7"/>',
  basket: '<path d="m3 10 2 10h14l2-10zM7 10l4-7m6 7-4-7M9 13v4m6-4v4"/>',
  cards: '<path d="m5 17-2-12 10-2"/><rect x="7" y="6" width="13" height="15" rx="2"/><path d="m13.5 10 2.5 3.5-2.5 3.5-2.5-3.5z"/>',
  tile: '<rect x="5" y="2" width="14" height="20" rx="3"/><circle cx="10" cy="7" r="1.5"/><circle cx="14" cy="12" r="1.5"/><circle cx="10" cy="17" r="1.5"/>',
  waves:
    '<path d="M2 7q3-4 6 0t6 0 6 0M2 12q3-4 6 0t6 0 6 0M2 17q3-4 6 0t6 0 6 0"/>',
  bird: '<path d="M2 17c4-1 5-5 8-6l-4-7 9 6q4-6 7-1l-3 2c-1 6-7 10-12 7l-5 1z"/><path d="m10 19-1 2m4-2-1 2"/>',
  film: '<rect x="3" y="5" width="18" height="14" rx="1"/><path d="M6 5v14M18 5v14M3 9h3m-3 5h3m12-5h3m-3 5h3"/>',
  book: '<path d="M2 5q5-2 10 1 5-3 10-1v14q-5-2-10 1-5-3-10-1zM12 6v14"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3 2"/>',
  chevron: '<path d="m9 5 7 7-7 7"/>',
  back: '<path d="m14 5-7 7 7 7"/>',
};
export function icon(name) {
  return (
    '<svg class="ico" aria-hidden="true" viewBox="0 0 24 24">' +
    paths[name] +
    "</svg>"
  );
}
