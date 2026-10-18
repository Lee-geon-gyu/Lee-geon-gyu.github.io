# Desk faces

These PNGs are unmodified 1280 x 720 browser captures of the actual Profile and
Contact DetailView, using locally hosted sans-serif fonts and original
portfolio content. The profile image contains all five original sections.
DeskObjects.js crops the screen/card in UV space, so no surrounding scene is
printed on either prop.

Profile screen bounds: x 18, y 18, width 1244, height 684.
Contact face bounds: x 260, y 100.5, width 760, height 519.

The contact page is the restored clean white capture. The notebook's single
binding ring, punched cover and paper stack are separate meshes; its reader
binding is separate CSS decoration. Do not bake those parts into the printed
page texture. Its cover is closed on the desk and flips behind the contact page
before the live reader handoff; closing reverses that same path.

When changing either UI or its content, capture its settled desktop dialog
again at 1280 x 720, replace the corresponding PNG, and update its UV crop if
the sheet bounds changed. Capture after fonts/images and opening animations
have finished. The physical tablet's screen remains black until activated;
its power animation is independent of the captured content.
