/* What a visitor can take from the page by hand: pictures, canvases, video and the 3D scenes are not offered a right-click menu
   or a drag, and text cannot be selected except contact details and form fields (the styles do that part). This keeps casual
   copying honest. It is not security: a browser always has the file it shows. The real protection is in `public/_headers`. */
(() => {
  const MEDIA = 'img, picture, canvas, video, audio, svg, object, embed, .frame, .p2card, .th, .leave-map';
  addEventListener(
    'contextmenu',
    (e) => {
      if (e.target.closest?.(MEDIA)) {
        e.preventDefault();
        e.stopImmediatePropagation(); // not even the page's own menu, and not the browser's one with Shift
      }
    },
    true,
  );
  addEventListener('dragstart', (e) => {
    if (e.target.closest?.(MEDIA) || e.target.tagName === 'IMG') e.preventDefault();
  });
  for (const img of document.querySelectorAll('img')) img.draggable = false;
})();
