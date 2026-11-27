# Safe Adventure Kit

A nature-themed web app with a saved home base and trusted contact, Google Maps links, SOS dialer access, a trail camera, and three offline games.

## Run locally

```sh
python3 -m http.server 3000 --bind 0.0.0.0
```

Open port 3000 in your browser. For offline support in the hosted app, load it once while connected over HTTPS or localhost, then reload. The app stores a home location and one trusted contact in browser storage. Location and camera access require browser permission. Live location, camera access, and phone/SMS handoff depend on the device. Directions are provided by Google Maps when connected. Use the emergency number for your current location.

Nunito is bundled under the SIL Open Font License. See [the font license](assets/OFL-Nunito.txt).

## Deploy on Vercel

In [Vercel's New Project page](https://vercel.com/new), import the GitHub repository. Choose **Other** for the framework preset and use the repository root. Leave the build and output directory overrides off. The site consists of static files, so it does not need a build command or any environment variables.

After deployment, open the generated HTTPS URL. Check that the dashboard loads, save a test home base, and verify that the games and the saved home base are available after reloading offline.
