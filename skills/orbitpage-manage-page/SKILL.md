---
name: orbitpage-manage-page
description: "Review, preview, edit, publish, and restore the OAuth-connected OrbitPage page. Use when a user asks to inspect their workspace or page, check publication status or plan capabilities, propose page changes, apply an approved preview, publish an exact revision, or restore a retained version."
---

# Manage an OrbitPage page

Operate only on the workspace connected through OrbitPage OAuth. Use the MCP tools for live state and controlled changes; never infer page contents, permissions, revisions, or publication state.

## Choose the workflow

- For workspace identity or publication questions, call `get_workspace` and `get_publication_status`.
- For page-content questions, call `get_page`. Call `get_page_capabilities` before recommending edits whose availability may depend on role or plan.
- For requested edits, follow the preview, approval, apply, and optional publish sequence below.
- For rollback requests, follow the version-restore sequence below.
- Do not activate for unrelated calendar, messaging, image-generation, domain-purchase, DNS, billing, or general web-development requests.

## Respect the Plugin boundary

- Treat this Plugin as a focused AI editor for one OAuth-connected page, not as a replacement for the OrbitPage dashboard.
- Only propose fields, block types, theme choices and operations returned by `get_page_capabilities`. Its plan, role and remaining allowance are authoritative.
- The Plugin can edit supported profile, social, block and theme fields and can publish or restore reviewed revisions.
- Media uploads, subpage creation or management, menu editing, analytics, collaborators, newsletters, Shop setup/files/booking links/publication, billing and custom domains are dashboard-only and are not returned by `get_page`. Explain that boundary clearly.
- When the requested operation is dashboard-only, do not call `preview_page_changes`; direct the user to the appropriate OrbitPage dashboard area.

## Read current state

1. Call only the minimum read tools needed.
2. Treat returned public URLs, revision numbers, permissions, limits, and content as authoritative.
3. Report whether the draft is published, has unpublished changes, or is still awaiting publication.
4. Do not expose OAuth tokens, credentials, internal identifiers, or debug payloads.

## Preview and apply changes

1. Call `get_page` for every section the request may affect.
2. Call `get_page_capabilities` when the requested fields, block types, or limits may depend on the connected plan or role.
3. Preserve all unspecified content. Do not silently rewrite links, theme, menu, subpages, consent settings, or text files.
4. Call `preview_page_changes` and retain its preview token, expected draft revision, and expiry exactly as returned.
5. Use the inline review card returned by `preview_page_changes` and summarize the affected fields in the conversation. Make clear that neither the draft nor the public page has changed; do not expose the opaque preview token to the user.
6. Stop for explicit approval. Do not interpret silence, a topic change, or an earlier general request as approval of the displayed proposal.
7. After approval, call `apply_page_changes` with the exact preview token. For a normal public edit, omit `publish` or set it to `true`; set `publish=false` only when the user explicitly requests a private draft.
8. For a public edit, report publication only when the tool returns `publication.status=published`. For a private edit, report the saved draft revision and whether it differs from the published revision.
9. If the preview expired or the revision changed, read the current page again and create a new preview. Never force or reconstruct a stale mutation.

## Publish safely

1. Use this separate workflow only for a preview that was intentionally applied with `publish=false`. Publish only after the user explicitly confirms that the saved private revision should become public.
2. Call `publish_page` with the exact saved revision as the expected revision.
3. Call `get_publication_status` after publishing.
4. Confirm the public URL, draft revision, published revision, and whether unpublished changes remain.
5. If publication is pending, say so without claiming the public page is already current.

## Restore a retained version

1. Call `list_page_versions` and summarize the available retained versions without choosing one for the user.
2. Ask the user to select a specific version and explicitly confirm restoration.
3. Call `restore_page_version` only for the selected version and use the current expected draft revision when available.
4. Keep the restored result private. Never publish a restored version automatically.
5. Report the new draft revision and make clear that the public page remains unchanged until separately confirmed and published.

## Response requirements

- Distinguish clearly between a proposal, a saved private draft, a pending publication, and a completed publication.
- State the affected sections and preserve information the tools did not return.
- Use the connected workspace only; do not ask the user for tenant IDs, page IDs, OAuth tokens, or passwords.
- Ask a focused clarification when the target content or requested outcome is ambiguous.
- Decline unsupported actions and explain the nearest supported OrbitPage workflow without invoking unrelated tools.

## Draft Shop products

When `get_page_capabilities` includes `shop.product.draft`, ask for the product
name, description, digital/service type and EUR price. Use `preview_page_changes`,
show the proposed products, then apply only after explicit confirmation. For a
Shop-only request use `apply_page_changes` with `publish=false`; page publication
does not activate products. Report that the products remain drafts. Files,
booking/Cal.com links and fulfillment instructions must be added manually in
Shop; uploads, setup, product activation, checkout and purchase management are
outside this MCP capability. Plan, Shop permission and catalog limits apply.
