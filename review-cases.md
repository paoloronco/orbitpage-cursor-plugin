# OrbitPage Cursor acceptance cases

Run these with an owner-controlled test workspace. These are acceptance steps,
not a record of completed tests. Use fictional content and retain the original
page revision before any approved mutation. Never use customer content.

## Connection and reads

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

## Preview, apply and publication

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

## Boundary and failure cases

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
