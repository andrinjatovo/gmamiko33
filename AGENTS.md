<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Admin access is validated server-side against `ADMIN_ACCESS_CODE` (or the existing `Admin_acces_code` secret), never a source-code credential; this preserves existing admin screens while protecting privileged recovery actions.
- Password recovery uses service-only atomic database functions and HMAC/AES-GCM cryptography with `PASSWORD_RECOVERY_KEY`; code verification issues an opaque single-use grant before the Auth password update, preventing replay and exposing no plaintext codes in storage.
