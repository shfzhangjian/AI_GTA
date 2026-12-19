const paths = {
  flag: "M5 21V3m0 1c6-5 9 4 16 0v11c-7 4-11-5-16 0",
  next: "m9 5 7 7-7 7",
  close: "M6 6l12 12M18 6 6 18",
  sound: "M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8m3-11q7 7 0 14",
  mute: "M3 9h4l5-5v16l-5-5H3zM16 10l5 5m0-5-5 5",
  help: "M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M9 9a3 3 0 1 1 4.5 2.6Q12 12.5 12 14m0 3v.1",
  full: "M8 4H4v4m12-4h4v4M4 16v4h4m12-4v4h-4",
  cpu: "M2 4h20v13H2zM9 21h6m-3-4v4",
  duo: "M14 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0M2 20q1-6 8-6t8 6m-1-16q6 4 0 8m2 3q3 1 3 5",
  swords:
    "M3 3l5 1 12 15-1 1L4 8zM14 20l6-6M14 8l3-4 4-1-1 5-4 3M9 14l-6 6 1 1 7-5M4 14l6 6",
  book: "M3 4q5-2 9 1 4-3 9-1v16q-5-2-9 1-4-3-9-1zM12 5v16",
  undo: "M9 4l-6 6 6 6M4 10h10q7 0 7 9",
  bulb: "M9 17c0-4-4-5-4-9a7 7 0 0 1 14 0c0 4-4 5-4 9zM10 21h4",
  eye: "M1 12Q12-4 23 12 12 28 1 12M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0",
  flip: "M5 6h16l-4-4M19 18H3l4 4M3 9v4m18-2v4",
  scroll:
    "M5 3h13q3 0 3 3v2h-4m0-2v12q0 3-3 3H4q-2 0-2-3v-2h11v2q0 3 2 3M5 16V5q0-2 2-2m1 5h6m-6 4h4",
};
export const icon = (n) =>
  '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="' +
  paths[n] +
  '"/></svg>';
document
  .querySelectorAll("[data-i]")
  .forEach((b) => b.insertAdjacentHTML("afterbegin", icon(b.dataset.i)));
