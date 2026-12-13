# Aphelion

[项目交接与 V2 讨论清单](HANDOFF.md) · [初版产品需求](V1.md) · [正式网站](https://aphelion-website-inky.vercel.app/)

## 新对话从这里开始

> 请接续我的个人网站 Aphelion。先读 https://github.com/Aphlion-Fan/aphelion-website/blob/main/HANDOFF.md 和仓库里的 V1.md，核对最新 main 与生产站。用中文沟通，网站界面保持英文，保留现有视觉、焦点原则和渐进式披露。V1 已上线，V2 先讨论图片切换延迟和长期图文管理。请先了解我的使用场景，再比较静态优化、托管 CMS 和自建后端的成本与维护难度。技术栈尚未决定，本轮先讨论，暂不改代码、部署或开通服务。

## Running the site

A static personal portfolio with three interactive Canvas studies. Open `index.html` directly or run `python3 -m http.server 3000` in this folder.

- Move the pointer to displace particles. Click or tap to scatter more.
- Select a study in Projects. Use the waveform at the lower right to pause or resume motion. The initial state follows the device's reduced-motion setting.
- Edit the biography and profile links in `index.html`, projects in `projects.js`, and blog posts in `blogs.js`. The canvas scenes are in `sky.js`, with responsive layout in `style.css`.

Space Grotesk and Space Mono are bundled under the SIL Open Font License. See the license files in [fonts](fonts). The custom Aphelion lettering lives in `aphelion.svg`.

## Stellar current preview

The home scene combines two cached dust disks with projected orbital trails and foreground stars. Move the pointer to tilt the disk or click the background to trigger a collapse and outward pulse. Open `?classic` for the original monochrome scene. The motion toggle and reduced-motion preference apply to both versions.

## Library

Sci-Fi is the default collection. Open `#library/movies` for Movies. The `movies` array in `library.js` defines film order, images and notes. Each film has a 4:3 overview and a portrait detail, such as `#library/movies/oppenheimer/detail`. See [HANDOFF.md](HANDOFF.md) for the image inventory, navigation tests and release steps.

Open `#library` to browse the sample science fiction shelf. The data is in the `books` array in `library.js`. Use a stable, unique lowercase slug for each id so links like `#library/dune` keep working. Keep the `books` and `reading` IDs in sync. The cover art is generated locally. Left and right arrow keys, the title list and the previous/next controls all update browser history.

Projects have direct links at `#projects/contact`, `#projects/galaxy` and `#projects/tide`.

Open a jacket or select Book details to read the book's themes, critical lens and discussion question. Each title has a link such as `#library/dune/detail`. Wheel over the jacket, drag it horizontally or swipe to change books on the shelf. Escape returns from a detail page to the selected title. Store additional commentary under the matching book id in `reading`.

Scroll down from Home to About or open `#about` directly. Each collection has independent entries and navigation. Keep old Notes aliases in `blogs.js` for incoming links and bookmarks.

## Navigation and search

- Use the wheel or arrow keys in Projects, Blogs and the Library shelf. Click a title or preview action for a focused detail view, such as `#projects/galaxy/detail` or `#blogs/light-in-transit/detail`. Vertical scrolling stays within the detail. Escape returns to the selected preview. A horizontal swipe across the project or text also moves between entries.
- A book detail keeps vertical scrolling for reading. Use left and right, or the controls at the end, to change books. Escape returns to the shelf.
- The magnifier, `/` or Ctrl/Command + K opens the site index. Search terms match titles, categories, body text, authors and publication years. Arrow keys move between matches, Enter opens a result and Escape closes the dialog.
- Bookmark icons store only item paths in this browser's local storage under `aphelion-saved-v1`. If unavailable, the list lasts for the current tab. Find it under Saved in the index.
- Copy link uses the current page address. A cloud development preview still requires access to the preview environment.
- `navigation.js` handles canonical hashes, history and input gestures. `index-tools.js` builds the local index from the project, blog and book data.

## Regression checks

With the site running on port 3000 and Python Playwright plus Chromium installed, run `python tests/navigation.py`. Set `SITE_URL` to override the local server URL. No build dependencies are needed to serve the site.
