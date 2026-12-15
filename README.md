# Interval Tree Explorer

An interactive, responsive learning website about interval trees. Built with plain HTML, CSS, and JavaScript — no frameworks, build tools, or dependencies required.

## Features

- Beginner-friendly explanation of intervals, overlap, and the `max` endpoint.
- Insert custom intervals.
- Search for all intervals that overlap a query range.
- Visual tree ordered by low endpoint, with each node's subtree `max`.
- Number-line view that highlights matching intervals.
- Interactive 3D tree view: drag to rotate, scroll to zoom, and reset the camera.
- Resettable example data and responsive layout.

## Run locally

1. Download or clone this repository.
2. Open `index.html` in your browser.

No installation is required.

## Publish using GitHub Pages

1. Create a new GitHub repository (for example, `interval-tree-explorer`).
2. Upload `index.html`, `style.css`, `script.js`, and `README.md` to the repository's root.
3. Open the repository's **Settings → Pages**.
4. Under **Build and deployment**, choose **Deploy from a branch**.
5. Select the `main` branch and `/ (root)` folder, then click **Save**.
6. Wait for GitHub Pages to publish the site. Your website URL will appear in the Pages section.

## How the visualizer works

The demo uses a binary search tree ordered by interval low endpoints. Each node stores:

- `low`: interval's starting endpoint.
- `high`: interval's ending endpoint.
- `max`: largest `high` endpoint anywhere in that node's subtree.

Two closed intervals `[a, b]` and `[c, d]` overlap if `a <= d` and `c <= b`.

**Important:** This teaching implementation is an ordinary, unbalanced BST. It demonstrates the interval-tree augmentation and pruning idea, but it does not implement AVL/red-black balancing. Therefore its worst-case height and operation time can be O(n), rather than guaranteed O(log n). The all-overlaps traversal is intended as a clear educational demonstration, not a fully optimized production implementation.
