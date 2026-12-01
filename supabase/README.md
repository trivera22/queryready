# QueryReady accounts (Supabase)

Accounts are optional. Guests keep practicing with progress saved in their browser. Signing in saves the
same progress (answers, mock interviews, guide chapters read, AI questions, drafts) to a Supabase table,
merged so two devices never overwrite each other. Loaded Kaggle CSVs stay on the device.

## One-time setup

1. Create a free project at https://supabase.com (name it `queryready`, save the database password somewhere safe).
2. **SQL Editor > New query**: paste `setup.sql` from this folder and press **Run**.
3. **Authentication > Sign In / Providers > Email**: keep Email on and turn **Confirm email** off.
   Supabase's built-in email sender only allows a few emails per hour, so confirmation emails would block sign-ups.
   Password reset emails still work at low volume.
4. **Authentication > URL Configuration**: set Site URL to `https://trivera22.github.io/queryready/` and add
   `https://trivera22.github.io/queryready/**` to Redirect URLs.
5. **Project Settings > API Keys**: copy the Project URL and the **anon / publishable** key into `config.js`
   (`window.QR_ACCOUNTS`). Never use the `service_role` / secret key anywhere in this repo.

Leaving `url` or `anonKey` empty turns accounts off and hides the Sign in button.

## Why the public key is safe

Row-level security in `setup.sql` lets a signed-in person read and write only the row whose `user_id` is their own,
and lets anonymous visitors read nothing. The key only identifies the project.
