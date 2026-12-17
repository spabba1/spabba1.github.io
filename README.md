# Shiva Builds
[Portfolio](https://spabba1.github.io/) · [Manage public files](https://spabba1.github.io/manage.html) · [Live coding](https://spabba1.github.io/studio.html)

Use the manager to upload publicly shareable résumés, certificates and documents. GitHub sign-in controls write access. Replace resumes/Shivasai-Pabba-Resume.pdf to update the main résumé. Deleting a file does not erase Git history. Each Pages build indexes public files using Jekyll in files.json. Keep Jekyll enabled.

Edit index.html for biography, contact and project cards. Edit jobs and cases in app.js for experience and system design. Update apply.js for the application draft. Commit changes to main. The public site updates after the GitHub Pages deployment finishes.

For the coding studio, edit src/studio.js. Inside src run npm install followed by npx esbuild studio.js --bundle --minify --outfile=../studio.js. SQL runs in SQLite in query.js. Use only trusted JavaScript snippets. Export C# and run dotnet run locally.
