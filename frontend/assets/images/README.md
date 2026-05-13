# Images

Drop your photos here. The frontend looks for the following filenames (first match wins):

| What | Filenames it looks for |
|---|---|
| Shanghai (journey card, bottom-right) | `shanghai.jpg`, `shanghai.jpeg`, `shanghai.png`, `shanghai.webp` |
| Toronto (journey card, bottom-right)  | `toronto.jpg`, `toronto.jpeg`, `toronto.png`, `toronto.webp` |
| Chestnut (Pets window — British Shorthair) | `chestnut.jpg`, `chestnut.jpeg`, `chestnut.png`, `chestnut.webp` |
| Milos (Pets window — Ball Python) | `milos.jpg`, `milos.jpeg`, `milos.png`, `milos.webp` |

If a file is missing, the UI falls back to the illustrated SVG (Shanghai/Toronto) or emoji
placeholders (pets), so the site still works.

To add more candidate filenames, edit `frontend/js/config.js` → `APP_CONFIG.FILES`.
