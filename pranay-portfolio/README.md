# Pranay Mohature: portfolio

Plain HTML, CSS and JavaScript. No build step.

## Run it
1. Unzip, then in VS Code choose File > Open Folder and pick `portfolio`.
2. Install the "Live Server" extension.
3. Right-click `index.html` > Open with Live Server. The page reloads when you save.

Double-clicking `index.html` also works. Fonts need an internet connection.

## Files
    index.html      all text and sections
    css/theme.css   colours
    css/style.css   layout and animations
    css/icons.css   technology icons
    js/main.js      skills list, theme, cursor, ladder, scroll effects
    assets/images/  your photo
    assets/resume/  resume PDF and page previews

## Common changes
- **Photo:** replace `assets/images/profile.jpg` (portrait, about 800x1000).
- **Resume:** replace the PDF, keeping the same name. The popup shows `page-1.jpg`, `page-2.jpg`, so export new page images too. If the page count changes, edit the `<img>` lines in `index.html`.
- **Skills:** edit the `S` object in `js/main.js`. For an icon, add a `.i-name` rule in `css/icons.css` and map the skill to `name` in `ICON`.
- **Project:** copy a `<details>...</details>` block in `index.html`.
- **Job:** add a button with class `t` and `data-j="id"`, plus an `<article id="id" hidden>`.

## Publish with GitHub Pages
Push the folder contents to a repository, then open Settings > Pages and deploy from the `main` branch.

Your phone number is in `index.html` and in the resume. Remove it first if you do not want it public.
