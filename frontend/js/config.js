/* ============================================================
   Frontend config
   --------------------------------------------------------------
   Adjust these for your environment.
   ============================================================ */

window.APP_CONFIG = {
  // URL of your backend's /api/chat endpoint.
  // - For local dev with the bundled backend: '/api/chat' (when backend serves
  //   the frontend) or 'http://localhost:3000/api/chat' if running separately.
  // - For production: the full URL of your deployed backend, e.g.
  //   'https://williamyang-portfolio.onrender.com/api/chat'
  CHAT_ENDPOINT: '/api/chat',

  // Formspree form ID for the contact form.
  // Sign up at https://formspree.io, create a form, paste the ID (the part
  // after https://formspree.io/f/ in the form URL).
  FORMSPREE_ID: 'YOUR_FORM_ID',

  // Where static assets live, relative to the frontend root.
  ASSETS: {
    images: './assets/images',
    pdfs:   './assets/pdfs',
  },

  // File name lookups (first match wins).
  FILES: {
    shanghai:  ['shanghai.jpg', 'shanghai.jpeg', 'shanghai.png', 'shanghai.webp'],
    toronto:   ['toronto.jpg',  'toronto.jpeg',  'toronto.png',  'toronto.webp'],
    chestnut:  ['chestnut.jpg', 'chestnut.jpeg', 'chestnut.png', 'chestnut.webp'],
    milos:     ['milos.jpg',    'milos.jpeg',    'milos.png',    'milos.webp'],
    resume:    ['resume.pdf'],
    cocoa:     ['cocoa.pdf'],
    expedia:   ['expedia.pdf'],
  },
};
