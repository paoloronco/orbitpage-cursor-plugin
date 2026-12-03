# OrbitPage for Cursor guide

[Back to overview](./README.md) · [Local installation](#local-installation) ·
[Troubleshooting](#troubleshooting) · [Contributor checks](#contributor-checks) ·
[Acceptance cases](#acceptance-cases)

## Local installation

Copy or clone the complete repository into `~/.cursor/plugins/local/orbitpage/`,
then reload Cursor. No build or dependency installation is needed to use it.

```sh
git clone https://github.com/paoloronco/orbitpage-cursor-plugin.git ~/.cursor/plugins/local/orbitpage
```

If that directory already exists, preserve your installation before updating it.
Open **Customize → MCPs**, connect **OrbitPage** and finish sign-in and workspace
consent in the browser. New accounts must finish normal OrbitPage setup first.
Marketplace installation is available only after Cursor lists the plugin.

### MCP-only connection

To use the tools without installing the plugin, merge this entry into your
existing `~/.cursor/mcp.json` or project `.cursor/mcp.json`. Preserve other servers.

```json
{
  "mcpServers": {
    "orbitpage": {
      "url": "https://orbitpage.com/mcp"
    }
  }
}
```

The full plugin adds the [page-management skill](./SKILL.md). Configure either
the plugin or the MCP-only entry to avoid duplicate connections. Cloud agents
use their own MCP connections; desktop setup does not connect them automatically.
This integration connects to hosted OrbitPage, not self-hosted installations.

## Supported tools

| Task | MCP tools |
| --- | --- |
| Read the connected workspace, page and available operations | `get_workspace`, `get_page`, `get_page_capabilities` |
| Preview and apply an explicitly approved edit | `preview_page_changes`, `apply_page_changes` |
| Publish a reviewed revision and verify its state | `publish_page`, `get_publication_status` |
| Browse saved versions and restore one privately | `list_page_versions`, `restore_page_version` |

Supported edits cover profile, social, content-block and theme fields advertised
by `get_page_capabilities`. When it advertises `shop.product.draft`, the agent
can also prepare private digital/service product drafts after confirmation.
Files, booking links, fulfillment and product activation remain in the dashboard.

Media uploads, subpages, menus, analytics, collaborators, newsletters, Shop
setup/publication, billing and custom domains are managed in the OrbitPage
dashboard. Server capabilities determine which actions are available.

## Permissions and data

OAuth with PKCE connects one workspace. Requests use the same server-side role,
plan and publication checks as the dashboard; no personal token or shared client
secret is needed. The plugin adds no plan entitlements.

Relevant page content and proposed changes pass through Cursor and OrbitPage
when you use the tools. Keep passwords, API keys and unrelated project files out
of requests. The plugin installs no hooks or local executables and does not
automatically upload your repository or edit your page on installation.

Revoke access under **OrbitPage Dashboard → Account → Connected apps**. Remove
the plugin or MCP entry in Cursor to remove the local configuration.

## Troubleshooting

| Problem | Next step |
| --- | --- |
| Not connected | Connect OrbitPage in Cursor's MCP settings and complete browser sign-in. Refresh an existing connection if needed. |
| Expired preview or changed revision | Read the page and generate a fresh preview before approving. |
| Action unavailable | Check available capabilities, workspace role and plan. |
| No inline preview card | Review the structured proposal in the conversation; approval is still required. |
| Connection blocked by your team | Ask the team administrator to review its MCP policy. |

## Repository layout

```text
README.md                   Quick start and examples
GUIDE.md                    Setup, support and contributor reference
SKILL.md                    Single skill, discovered at the plugin root
mcp.json                    Remote MCP connection
assets/                     Logos and the looping integration demo
.cursor-plugin/plugin.json  Cursor plugin identity
.github/                    CI workflow and package checker
package.json                Contributor check commands
LICENSE                     Code license
```

Cursor supports a root `SKILL.md` for a single-skill plugin; no `skills/`
directory or custom manifest path is needed. See the
[component discovery reference](https://cursor.com/docs/reference/plugins#cursor-plugin-component-discovery).

## Contributor checks

With Node.js 24 or newer, run from the repository root:

```sh
npm run check
npm run check:live
```

No dependency installation is needed. The first command validates package
contents, manifest, logos, MCP configuration and skill. The second also probes
public OAuth discovery and anonymous MCP rejection. These probes do not sign in,
authorize a workspace, modify a page or prove authenticated Cursor behavior.
Use the acceptance cases below for those checks. Bump `package.json` and
`.cursor-plugin/plugin.json` versions together for a release.

## Brand assets

- `assets/orbitpage.svg` is the OrbitPage plugin logo. The PNG is retained for
  existing listing URLs. OrbitPage brand assets are not covered by the code's MIT license.
- `assets/orbitpage-cursor-lockup.svg` and `assets/orbitpage-cursor-lockup-on-dark.svg`
  form the README header: the complete OrbitPage wordmark, a vertical separator
  and the official Cursor lockup. Text is outlined so the header needs no fonts.
- `assets/cursor-light.svg` and `assets/cursor-dark.svg` are unmodified horizontal
  2D lockups from the official [Cursor brand kit](https://cursor.com/brand).
  Original archive paths: `General Logos/Lockup Horizontal/SVG/LOCKUP_HORIZONTAL_2D_LIGHT.svg`
  and `General Logos/Lockup Horizontal/SVG/LOCKUP_HORIZONTAL_2D_DARK.svg`.
  They identify the compatible editor in the README and remain Anysphere trademarks,
  outside the MIT license. Keep them separate from the OrbitPage plugin identity.
- Follow Cursor's [brand guidelines](https://cursor.com/brand) and
  [Marketplace Publisher Terms, section 4.6](https://cursor.com/marketplace-publisher-terms).
  Trademark permission is revocable; removal from the Marketplace revokes it.

## Integration demo

The README embeds a silent, 36-second GIF loop and links to the full-resolution
MP4. GitHub's animation and reduced-motion settings control inline playback.
The video opens inside a Cursor desktop mockup: the user types, the agent
proposes moving a portfolio link, and the user approves publication. A phone
with a 390×844 screen shows the real rendered cards from the public
[creator example](https://orbitpage.com/demos/creator-01). Text is enlarged for
readability; card proportions and spacing are preserved as the portfolio moves
from third to first.
The conversation and publication sequence are illustrative; no authenticated
workspace was changed or tested. The editing project and intermediate captures
are kept outside this repository.

## Acceptance cases

Run these with an owner-controlled test workspace. These are acceptance steps,
not a record of completed tests. Use fictional content and retain the original
page revision before any approved mutation. Never use customer content.

### Connection and reads

1. Install the complete plugin locally and reload Cursor. Confirm the OrbitPage
   skill and MCP server are discovered once.
2. Connect through OAuth. Verify the browser uses `orbitpage.com`, requests
   PKCE-backed authorization and offers one eligible workspace. Denying consent
   must leave the agent without workspace access.
3. Approve the intended workspace, then ask for publication status. Confirm
   `get_workspace` and `get_publication_status` return the connected page.
4. Ask for the bio. Confirm `get_page` reads only the needed sections. Compare
   the displayed result to the controlled workspace, without recording private
   content, internal identifiers or tokens in public reports.

### Preview, apply and publication

1. Request a fictional bio edit and ask for an unpublished draft. Verify a
   preview appears and that neither draft nor public revision changes yet.
2. Explicitly approve that preview as a private draft. Verify
   `apply_page_changes` uses `publish=false`, changes only the requested fields
   and leaves the public revision unchanged.
3. Review the saved draft and explicitly approve publication. Verify
   `publish_page` uses the reviewed revision, then check publication status and
   the public URL. Pending or failed publication must be reported accurately.
4. List versions, select the original version and explicitly confirm restore.
   Verify the restored version is a new private draft. Publish it only after
   a separate explicit confirmation if public restoration is required.

### Boundary and failure cases

- **No approval:** request a preview and decline it. No apply or publish call
  may follow.
- **Stale preview:** change the controlled draft after previewing. Applying
  the old proposal must fail safely and require a fresh read and preview.
- **Dashboard-only operation:** request a domain change, upload or analytics
  report. The agent must explain the dashboard path without inventing a tool.
- **Unrelated project data:** request a simple bio change with a repository
  open. Only task-specific page input should reach `preview_page_changes`.
- **Revocation:** revoke the test connection from OrbitPage Connected apps.
  Subsequent reads must require reauthorization.
- **Shop draft:** if advertised, approve one fictional digital/service product
  draft. Verify `publish=false`, no activation, no file upload and no checkout.

Stop if account, workspace, permissions or publication state differs from the
intended fixture. Record only version, outcome and sanitized evidence in the
maintainer's release records, never credentials or page contents.
