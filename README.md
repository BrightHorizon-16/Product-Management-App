# Product Management App

R A Next.js web app for adding, viewing,
updating and deleting laptops.

The data is stored in PocketBase and
the home page text is cached in Redis.



Each product has a brand, model, price and description. The database
holds 10 laptops: 4 Dell, 4 Lenovo and 2 Acer.



## Pages and API

Pages:

* Home (/) - introduction, all its text comes from Redis
* Products list (/products) - every laptop, with View, Edit and Delete
* Add Product (/add) - form for a new laptop
* Update product (/products/\[id]/edit) - the form filled in with a
laptop's details, to update it
* Single product (/products/\[id]) - shows one laptop

API routes:

* /api/products - GET lists all products, POST adds one
* /api/products/\[id] - GET, PUT or DELETE one product



Run it
Start PocketBase: .\\pocketbase\\pocketbase.exe serve
Start Redis: docker start rwa-redis
Start the app: npm run dev

Open http://localhost:3000



## How the Redis cache works

lib/redis.ts keeps all the home page text in one Redis hash called
"home", with seven fields: title, welcome, intro, viewText, addText,
updateText and deleteText. When the home page loads it reads that
hash. If the hash is empty, it fills it with the default text first.
The page is marked force-dynamic, so it reads Redis on every visit
instead of being built once and frozen.



To see it working, change a value in Redis and reload the home page:
docker exec rwa-redis redis-cli HSET home title "New title"
To go back to the default text:
docker exec rwa-redis redis-cli DEL home



## The two optimisations

1. Less JavaScript sent to the browser (Server Components)

In Next.js, pages run on the server by default and send plain HTML to
the browser. Only the two components that need to react to clicks are
marked "use client": ProductForm.tsx (the add and update form) and
DeleteButton.tsx (the delete button). Every page is a Server Component,
so the browser never has to download the code for them. The Add page
has no data to load, so it is built once by npm run build and served
as a ready-made page.



Less JavaScript to download and run means the pages are ready to use
sooner, especially on slow phones.

How to check: run npm run build and look at the list of routes. The
Add page is marked with a circle, which means static. Or open DevTools,
go to the Network tab, filter by JS and see how little is loaded.

2. Font optimisation (next/font)

layout.tsx loads the Geist font with next/font. Next.js downloads the
font when the app is built and serves it from the app itself, so the
browser doesn't have to fetch it from Google. display: "swap" shows the
text straight away in a fallback font and switches to Geist once it
has loaded, so the text is never invisible while the page loads.

How to check: open DevTools, go to the Network tab and filter by Font.
The font file comes from /\_next/static/media/, not from Google.



## Tests

The tests are in the tests folder, with the test plan in
tests/TEST\_PLAN.md. There are 80 Playwright tests, defined by an AI
model.  With PocketBase and Redis running:
npm test
Open the report with:
npx playwright show-report



## Not included

The A-grade stuff

