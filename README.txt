CHIC WARDROBE — UPDATED STARTER

FLOW
1. index.html is the cover. Top-right SIGN UP and LOG IN are the entry points.
2. New users register at signup.html; existing users log in at login.html.
3. Successful demo registration/login opens dashboard.html, the main home page.
4. dashboard.html introduces Mix & Match and Preloved.
5. Mix & Match requires a demo login; visitors are sent to login.html. Preloved is linked from the main page.

RUN
Extract into XAMPP/htdocs, start Apache, then open http://localhost/CHIC-Wardrobe/

AUTH NOTE
Authentication here is a browser-only demo using localStorage. It is NOT secure and does not use MySQL/PHP. For the actual university project, connect these forms to the existing PHP handlers and MySQL users table. Real access protection must be implemented server-side in PHP; the JavaScript guard is only a demo. Preserve the team's existing PHP files/handlers.

This is an updated standalone starter, not merged with the original project ZIP or the team's PHP/MySQL files.


VISUAL UPDATE
- Added a subtle pink leopard-print texture from the supplied reference image.
- The original Windows 95-inspired panels, layout, colors and Google Fonts
  (DM Mono, Playfair Display and Great Vibes) are kept as they were.
- The Pinterest header area was cropped from the texture asset.

MIX & MATCH + STORE UPDATE
- Click a wardrobe photo to choose ADD TO LOOK or SELL THIS ITEM.
- SAVE LOOK stores the combination. OPEN & EDIT loads it back onto the canvas.
- SELL THIS LOOK and SELL AS SET send a complete outfit to the Store.
- The Store form carries the selected photo(s), then lets the seller enter
  the title, category, price, New/Preloved type, condition and description.
- Listings and saved looks are a browser demo stored in localStorage. They
  remain in the same browser profile; they are not yet shared between users
  or devices and are not written to MySQL until PHP endpoints are connected.

MYSQL DATABASE
- The full starter schema is in database.sql.
- In XAMPP, start MySQL, open phpMyAdmin, choose Import, and import database.sql.
- The schema covers users, addresses, wardrobe uploads, saved outfits,
  marketplace listings, cart, favorites, orders, seller fulfillment and payments.

IMPORTANT DEVELOPMENT NOTE
The current HTML/JavaScript starter still uses localStorage for its demo
login, wardrobe, saved looks and sample Preloved products. Adding database.sql
does NOT automatically connect the pages to MySQL. The next development step
is to build PHP endpoints using PDO/prepared statements and replace the demo
localStorage logic. For real payments, use a payment gateway checkout and
verify signed callbacks on the server; do not collect or store card numbers,
CVV, PIN or OTP in CHIC WARDROBE.


MY HOME NAVIGATION FIX
- HOME is the main members' landing page (dashboard.html).
- MY HOME is the account page (my-home.html): it shows the signed-in demo user's own Store listings, wardrobe count and saved looks.
- To create a listing, use SELL AN ITEM / OUTFIT in My Home or the Store page. The actual listing form lives on the Store page.
- If My Home is opened while signed out, the demo sends the visitor to login and returns to My Home after a successful login.
