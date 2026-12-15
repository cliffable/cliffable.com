# Reviewing Cliffable

In GitHub Desktop, fetch origin and switch to website-redesign with a clean working tree. Open the repository root in VS Code and start Live Server from index.html. Use the root of the site so that absolute links resolve. For example, open http://127.0.0.1:5500/ and http://127.0.0.1:5500/.github/playground.htm on the same port. If your server hides dot folders, run `python3 -m http.server 8000 --bind 127.0.0.1` from the repository and use port 8000 instead. Local previews retain the original Analytics tags.

The playground opens the AI project. Use its page selector or the site navigation. Scroll down the left panel for spacing, sizing and Copy both themes. Colours are separate for light and dark mode. Dimensions apply to both. The normal site remembers your theme in the browser. The playground keeps edits in memory only. Refresh or Reset all discards them.

To keep changes, copy both themes, replace the first two rules in styles.css (from :root through the closing brace of the dark theme, before RESET), and save. Keep these as the first two rules for the playground. Review both themes and check contrast before committing. The .github directory is excluded from S3 sync and sitemap generation. Anyone with repository access can see it.

## New content

Copy a template into the corresponding project or note directory. Replace the sample tags and dates. Keep section headings as h2 inside the article container. The contents list uses these headings and respects existing IDs. Use a unique ID when you want a stable anchor. Topic colours and icons are selected by heading text in scripts/layout.js. To highlight a paragraph, use the following markup. Supported kinds are decision, cost, security, challenge and result.

```html
<aside class="callout" data-kind="decision">
  <div>
    <strong>Design decision</strong>
    <p>Explain the decision and its consequences.</p>
  </div>
</aside>
```

SVGs are local Lucide icons under assets/icons with the licence alongside them. No build step is required. Merging to main triggers the existing deployment workflow. Review before merging.
