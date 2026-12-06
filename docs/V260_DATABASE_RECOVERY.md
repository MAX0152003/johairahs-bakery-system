# V260 database and Storage recovery

The owner-operated backup tool is separate from the public web application. It uses Node 22, Supabase CLI, AWS CLI v2, GNU tar and GnuPG on a trusted computer; Windows users can use WSL. No paid backup service is enabled.

## Setup

1. Clone this repository privately and link the Supabase CLI to the bakery project (zeofwszebbvfiemrafjp). Follow the current CLI help and install Docker if required.
2. In the Supabase Storage dashboard, configure S3 access and a local AWS CLI profile. Use the actual project S3 endpoint; never share its credentials in chat or Git.
3. Generate a GPG key pair, verify its full fingerprint, and store its private key and passphrase safely. Use an encrypted local drive outside the repository.
4. Set local environment variables JHB_BACKUP_ROOT (existing encrypted directory), JHB_GPG_RECIPIENT (full verified fingerprint), JHB_S3_ENDPOINT (project Storage S3 URL) and AWS_PROFILE. Keep all credentials on your computer.

## Backup and verify

From the repository root:

    node scripts/backup-recovery-v260.mjs backup
    node scripts/backup-recovery-v260.mjs verify /path/to/johairah-db-....tar.gpg

The backup gathers role, schema, data and migration history dumps, an auth/storage schema diff, and actual Storage object bytes with original key and metadata. It encrypts a checksum-manifest archive. Verify decrypts locally and hashes every member. Temporary plaintext is deleted on normal completion; this is not secure erasure, so use an encrypted local drive.

Run during a quiet period: database dumps and object downloads are not a single transactional snapshot. Compare object counts and keep a second verified encrypted copy. The script is read-only against production. No schedule is installed by this patch; schedule on a trusted owner-managed computer only after a successful run.

## Restore

Never test restoration against production. Follow the current Supabase logical restore procedure:
https://supabase.com/docs/guides/platform/migrating-within-supabase/backup-restore

Use a disposable local Supabase environment or isolated destination. Review SQL and disable outbound hooks/cron before restoring. Restore roles, schema, data, migration history and reviewed auth/storage custom changes as appropriate. Restore Storage object bytes through the supported Storage API from the manifest; do not manually insert object metadata as a substitute for uploading files. Recreate project configuration, authentication providers, secrets and Edge Function deployments separately. Vault or column encryption may need separate root-key recovery. Verify roles, logins, product images, receipt attachments, sales totals and duplicate-payment protections.

The repository's isolated PostgreSQL drill uses synthetic preorder data, not production credentials. A successful drill does not prove that all production Supabase services have been recovered. A full production backup and isolated restore must be performed and verified by the owner before reliance.
