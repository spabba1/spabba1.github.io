# Shiva Builds
[Portfolio](https://spabba1.github.io/) · [Manage public files](https://spabba1.github.io/manage.html) · [Live coding](https://spabba1.github.io/studio.html)

Use the manager to upload publicly shareable résumés, certificates and documents. GitHub sign-in controls write access. Replace resumes/Shivasai-Pabba-Resume.pdf to update the main résumé. Deleting a file does not erase Git history. Each Pages build indexes public files using Jekyll in files.json. Keep Jekyll enabled.

Edit index.html for biography, contact and project cards. Edit jobs and cases in app.js for experience and system design. Update apply.js for the application draft. Commit changes to main. The public site updates after the GitHub Pages deployment finishes.

## Live coding studio

The [studio](https://spabba1.github.io/studio.html) supports TypeScript, JavaScript, SQLite and downloadable .NET 8 examples. The default exercise asks for the largest sum of exactly k consecutive numbers. Try replacing the initialization of best with zero and running tests. The negative-only case demonstrates why the first complete window is a better starting point.

- Ctrl or Cmd + Enter runs the current example. Add Shift to run tests.
- Each JavaScript or TypeScript test takes an array of function arguments and an expected JSON value. The runner compares nested arrays and objects and reports exceptions per test. Use synchronous functions with JSON-compatible results.
- The TypeScript compiler runs in a separate worker with ES2022 declarations and console.log. The compiled code runs in a short-lived worker. Use only trusted code.
- The SQL tab starts a fresh SQLite database for every execution. The example test checks paid totals and ordering.
- Download the C# sliding-window example, extract the folder, then run dotnet run and dotnet test Tests with the .NET 8 SDK installed. The first test run restores NuGet packages.
- AI coaching starts with a prompt preview. Browsers with a ready on-device LanguageModel can provide feedback locally. Otherwise, review and copy the prompt manually to a preferred AI service. Never paste sensitive source code.

### Development

Use Node 22 or newer. In src run npm ci, npm test, and npm run build. Run node export-test.mjs to verify the generated C# tests against the .NET SDK. Edit examples.js for exercises and project.js for the C# exporter. Rebuild ts-engine.bin with npm run compiler when changing TypeScript or the compiler host. Commit the rebuilt assets alongside the sources. Serve the repository through HTTP for worker support.
