# China 2027 planner

An interactive trip planner for Beijing, Xi'an, Chengdu, Shanghai, Keqiao, Yangshuo and Shenzhen. Set your dates, paste Trip.com or map links, and see distances, hotel prices, trains and flights, weather, holiday crowds, a budget, a booking checklist, who is doing what, and taxi cards in Chinese.

- **Your plans are not in this repository.** They save on your device and online. Use "My plans" and your private link to open them on another device.
- **Prices** are for one room and two adults in Australian dollars. Use "Check live prices" with the "Copy for planner" bookmark to refresh them.
- **Offline:** after the first visit the whole planner works without internet. On a phone, add it to your home screen.
- **To run it on your computer:** `python3 -m http.server` in this folder, then open http://localhost:8000.

Map data © OpenStreetMap contributors (ODbL) and Overture Maps Foundation. Maps drawn with Leaflet (BSD 2-Clause). Hotel names, positions, prices and train times come from Trip.com. Climate averages are from NOAA GHCN-Daily.

## Saved plans

Plans save on the device and online (a Supabase table called `trip_plans`). There are no accounts: a random secret in your private link is the only way to open your plans, so do not post that link publicly. The key in `app.js` is a public browser key and gives no access to any plan by itself.

`qr.js` is qrcode-generator by Kazuhiko Arase, MIT licence.
