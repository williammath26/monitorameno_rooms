<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

- Real clinic data is loaded through authenticated route loaders and a query-backed store; never seed on page load or maintain a parallel mock store.
- All private Portuguese screens live under the managed client-only authenticated layout so local sessions survive reloads.
- Roles and administrator grants live only in user_roles and are checked server-side before Auth admin operations; profile fields cannot grant privileges.
- Chat attachments use private storage object paths and short-lived signed download URLs because public buckets are blocked by workspace policy.
- Ticket pending state uses is_pending alongside open/resolved status; the transition RPC writes history atomically.
- Auth identity changes invalidate router state once in the root; the custom client bearer middleware attaches sessions to protected server functions.
- Own-profile name changes use a validated authenticated server function and an owner-scoped RPC; password changes use Auth, while email, roles, and admin grants remain administrator-managed.
