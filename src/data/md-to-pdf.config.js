// src/data/md-to-pdf.config.js
module.exports = {
  stylesheet: ['src/data/resume-pdf.css'],
  launch_options: {
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  },
  pdf_options: {
    format: 'Letter',
    margin: {
      top: '0.5in',
      bottom: '0.5in',
      left: '0.55in',
      right: '0.55in',
    },
  },
};