const QRCode = require('qrcode');

const url = process.argv[2];

if (!url) {
  console.error("Please provide a URL! Usage: node generate-qr.js 'https://your-website.com'");
  process.exit(1);
}

QRCode.toFile('./website-qr.png', url, {
  color: {
    dark: '#000000',  // Black dots
    light: '#ffffff' // Transparent background
  }
}, function (err) {
  if (err) throw err;
  console.log(`✅ QR Code generated successfully for ${url}!`);
  console.log('You can find it at: ./website-qr.png');
});