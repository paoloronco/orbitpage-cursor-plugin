# OrbitPage for Cursor

Edit and publish your [OrbitPage](https://orbitpage.com) through Cursor's agent.
Read your page, review proposed changes, apply them after confirmation, and
check the published result without leaving your development workflow.

This plugin connects to the hosted OrbitPage service. It requires an OrbitPage
account with access to an eligible workspace and a Cursor version that supports
agent plugins and remote MCP. Your OrbitPage plan, role and remaining allowances
determine which operations are available. The plugin does not add entitlements
or connect to a self-hosted OrbitPage installation.

## Install and connect

When listed, find **OrbitPage** in Cursor's **Customize → Plugins** marketplace
and install it. Marketplace availability depends on Cursor's review.

For local development, put this complete plugin directory at
`~/.cursor/plugins/local/orbitpage/` and reload Cursor. The directory must contain
`.cursor-plugin/plugin.json`, `mcp.json`, `skills/` and `assets/`.

Open **Customize → MCPs** and connect the OrbitPage server. Sign in on
`orbitpage.com`, review the requested permissions, select one workspace and
approve the connection. New accounts must finish normal account setup first.
OAuth with PKCE and dynamic client registration handles authentication; no API
key, personal access token or shared client secret is needed.

For an MCP-only connection, merge this entry into your existing
`~/.cursor/mcp.json` or project `.cursor/mcp.json`, preserving other servers:

```json
{
  "mcpServers": {
    "orbitpage": {
      "url": "https://orbitpage.com/mcp"
    }
  }
}
```

MCP-only configuration provides the tools. Installing the full plugin also
provides the page-management skill. Avoid configuring both connections at once.
Cloud agents use their own configured MCP connections; a desktop configuration
does not automatically connect a cloud agent.

## Try it

- “Read my OrbitPage and tell me whether it has unpublished changes.”
- “Change my bio to ‘Independent designer and developer’. Show me the preview
  before changing anything.”
- “Add my project link to my page. Ask me for the URL and show me the proposal.”
- “List the retained versions of my page so I can choose one to restore.”

The agent reads the relevant page sections and available capabilities, prepares
a preview, and asks for explicit approval before applying it. Approved page
edits publish by default; ask for a private draft if you do not want publication.
Restoring a version creates a private draft and requires separate publication
approval. No edit or publication runs on installation.

## Supported actions

| Action | MCP tools |
| --- | --- |
| Read workspace, editable page and available operations | `get_workspace`, `get_page`, `get_page_capabilities` |
| Preview and apply an explicitly approved edit | `preview_page_changes`, `apply_page_changes` |
| Publish a reviewed revision and verify its state | `publish_page`, `get_publication_status` |
| List versions and restore a selected version privately | `list_page_versions`, `restore_page_version` |

Editable content includes supported profile, social, block and theme fields.
When the server advertises `shop.product.draft`, the agent can prepare private
digital/service product drafts after confirmation. Files, booking links,
fulfillment and product activation remain in the dashboard.

Media uploads, subpages, menus, analytics, collaborators, newsletters, Shop
setup/publication, billing and custom domains are managed in the OrbitPage
dashboard. Capability responses are authoritative; the plugin must not promise
unsupported operations.

## Permissions and data

The connected workspace is fixed by your OAuth approval. Requests use the same
server-side role, plan and publication validation as OrbitPage's dashboard.
Relevant page content and proposed changes pass through Cursor and OrbitPage
when you use the tools. Keep passwords, API keys and unrelated project files out
of page-change requests. This plugin installs no hooks or local executables and
does not automatically upload your repository.

Revoke access under **OrbitPage Dashboard → Account → Connected apps**. Remove
the plugin or MCP entry in Cursor to remove the local configuration.

## Troubleshooting

- **Not connected:** connect the server in Cursor's MCP settings and complete
  OrbitPage OAuth in your browser. Existing connections may need a refresh.
- **Expired preview or changed revision:** read the page and generate a new
  preview; do not retry an old approval against a newer draft.
- **Operation unavailable:** check `get_page_capabilities`, your role and plan.
- **No inline preview card:** review the structured proposal in the conversation;
  approval is still required even if your Cursor version cannot render MCP Apps.
- **Connection disabled by your team:** ask the team administrator to review its
  MCP policy. The plugin respects Cursor's allowlist and blocklist.

## Maintainer verification

No dependency installation is needed. With Node.js 24 or newer:

```sh
npm run check
npm run check:live
```

The first command validates package contents and configuration. The second
also probes public OAuth discovery and anonymous MCP rejection. These probes
do not authenticate, authorize a workspace, modify a page or prove that a
signed-in Cursor session works. Use the [review cases](./review-cases.md) for
authenticated acceptance checks on a controlled workspace.

## Links

- [OrbitPage](https://orbitpage.com)
- [Contact the publisher](mailto:contact@orbitpage.com)
- [Support](https://orbitpage.com/contact)
- [Privacy](https://orbitpage.com/privacy)
- [Terms](https://orbitpage.com/terms)
- [Cursor plugin documentation](https://cursor.com/docs/plugins)
- [Cursor MCP documentation](https://cursor.com/docs/mcp)

The plugin package is MIT licensed. OrbitPage's hosted service and brand assets
remain subject to their own terms; this license does not grant trademark rights.
