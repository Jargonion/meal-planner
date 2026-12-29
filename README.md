# Meal Planner

A phone-friendly meal library and shopping list. Rate your meals, choose some for the week, set the servings, and the ingredients are added up and grouped by supermarket section.

- Works offline and installs to the home screen on iPhone and Android.
- Plain HTML, CSS and JavaScript. No build step, accounts, server, tracking or outside services.
- Everything you enter stays on your phone. Each phone has its own separate copy.

## Install

Open the GitHub Pages address on your phone **and install the app before adding your own meals**. The browser and the installed app may keep separate data.

- **iPhone:** in Safari, tap Share, then **Add to Home Screen**.
- **Android:** in Chrome, open the menu, then **Install app** or **Add to Home screen**.

## Publish a change

1. Edit the files.
2. In `sw.js`, change the `VERSION` number, for example `'1.0.0'` to `'1.0.1'`. **Phones won't see your change if you skip this.**
3. If you added a file the app needs, add it to the `FILES` list in `sw.js`.
4. Upload all the changed files in one commit. If you edit files one at a time on GitHub instead, change `sw.js` last.
5. Wait a few minutes, then open the app while online. It shows **Update available**. Tap **Update now**.

Updates replace the app's files, not your saved meals or lists.

| File | What's in it |
| --- | --- |
| `data.js` | Units, supermarket sections, common ingredients, starter meals |
| `styles.css` | Colours and layout |
| `index.html`, `app.js` | Screens and buttons |
| `logic.js` | Adding up, scaling, searching, checking backups |
| `db.js` | Saving on the phone |
| `sw.js` | Offline use and updates |

Changing the starter meals never changes meals already saved. Phones without them are offered them on the Meals screen. You can add units and sections, but don't rename or remove them, because saved meals use those names. Read the note in `db.js` before changing how data is stored.

## Shopping

- Tap **×** to take off something you already have. It moves to **Already have**, and comes back if you add meals that need more.
- Under **Supermarket**, save a section order for each shop you use.
- **Print** makes a paper list. **Send** shares it as text.

## Sharing meals

In the **Share** tab, **Share meals** makes a file to send by message. On the other phone, save the file, then tap **Add meals from a file**. Meals are added, never replaced, and nothing passes through this repository.

## Backups

Use the **Share** tab to save everything to a file and restore it. Backup files hold your own data, so don't upload them here. `.gitignore` skips them in Git and GitHub Desktop, but **not** on GitHub's drag-and-drop upload page.

Renaming the repository or the GitHub account changes the app's address. Make a backup first, install from the new address, then restore.
