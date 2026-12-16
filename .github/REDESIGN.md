# Reviewing Cliffable

In GitHub Desktop, fetch origin and switch to website-redesign with a clean working tree. Open the repository root in VS Code and start Live Server from index.html. Use the root of the site so that absolute links resolve. For example, open http://127.0.0.1:5500/ and http://127.0.0.1:5500/.github/playground.htm on the same port. If your server hides dot folders, run `python3 -m http.server 8000 --bind 127.0.0.1` from the repository and use port 8000 instead. Local previews retain the original Analytics tags.

The playground opens the AI project. Use its page selector or the site navigation. Scroll down the left panel for spacing, sizing and Copy both themes. Colours are separate for light and dark mode. Dimensions apply to both. The normal site remembers your theme in the browser. The playground keeps edits in memory only. Refresh or Reset all discards them.

To keep changes, copy both themes, replace the first two rules in styles.css (from :root through the closing brace of the dark theme, before RESET), and save. Keep these as the first two rules for the playground. Review both themes and check contrast before committing. The .github directory is excluded from S3 sync and sitemap generation. Anyone with repository access can see it.

## New content

Copy a template into the corresponding project or note directory. Replace the sample tags and dates. Keep section headings as h2 inside the article container. The contents list uses these headings and respects existing IDs. Use a unique ID when you want a stable anchor. Headings remain plain. Every second section, including its heading, uses the surface colour in both themes. To highlight a paragraph, use the following markup. Supported kinds are decision, cost, security, challenge and result.

```html
<aside class="callout" data-kind="decision">
  <div>
    <strong>Design decision</strong>
    <p>Explain the decision and its consequences.</p>
  </div>
</aside>
```

SVGs are local Lucide icons under assets/icons with the licence alongside them. No build step is required. Merging to main triggers the existing deployment workflow. Review before merging.

Undo and Redo restore complete palette and sizing snapshots, including Reset all. History lasts for the current playground session, up to 100 changes. The notes controls set the Engineering Notes colours independently. Highlight controls the hero date in both modes. Header accent sets the toggle and navigation underline. Image border controls the fine outline around diagrams and screenshots in articles.

Service badges use the shared map in scripts/layout.js. Put a matching SVG under assets/icons/services and add its name to the map for a new service. Unknown tags display as plain text. The EC2 Auto Scaling service icon comes from @aws/pdk 0.26.15 (assets/aws-arch/compute/ec2_auto_scaling/service_icon.svg). OpenID uses Font Awesome 5 Brands by Dave Gandy via Iconify (https://github.com/FortAwesome/Font-Awesome, https://creativecommons.org/licenses/by/4.0/). The remaining service artwork comes from the Gilbarbara Logos collection via Iconify (CC0, https://github.com/gilbarbara/logos). Trademarks belong to their respective owners. The shared About fallback in scripts/layout.js uses the homepage biography. Update it alongside the three original About sections if changing the bio.

## Projects index

Deployment builds the static index before generating the sitemap. To preview new cards locally, run
`python3 .github/project_index.py` from the repository root and refresh Live Server. Commit the
generated index to keep local previews current. The homepage is managed separately.

New pages in `projects/` using the project template supply the H1, meta description, first image
after the H1 and original completion month. Undated pages stay off the index. Newer completions
come first, with filenames breaking ties. Updates do not affect ordering.

Edit the three filenames in `featured` in `.github/project_cards.json` to choose and order the
featured cards. Omit the .html extension. Optional overrides preserve existing card wording and
images. Use title, summary, src and alt as needed, with site-root image paths.
