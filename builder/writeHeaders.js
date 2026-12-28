const fs = require("fs");
const path = require("path");

const headers = `/*
  X-Content-Type-Options: nosniff

/*.mp4
  Cache-Control: public, max-age=31536000, immutable

/*.mp3
  Cache-Control: public, max-age=31536000, immutable

/*.jpeg
  Cache-Control: public, max-age=31536000, immutable

/*.jpg
  Cache-Control: public, max-age=31536000, immutable

/*.png
  Cache-Control: public, max-age=31536000, immutable

/*.webp
  Cache-Control: public, max-age=31536000, immutable

/*.js
  Cache-Control: public, max-age=31536000, immutable

/*.css
  Cache-Control: public, max-age=31536000, immutable
`;

const distDir = path.join(__dirname, "../dist");
if (fs.existsSync(distDir)) {
  fs.writeFileSync(path.join(distDir, "_headers"), headers, "utf-8");
  console.log("Generated dist/_headers for Cloudflare Pages CDN caching.");
}
