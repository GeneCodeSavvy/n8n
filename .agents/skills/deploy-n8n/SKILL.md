---
name: deploy-n8n
description: Resume or deploy the n8n-style workflow demo on the existing Side Projects Google Cloud VM and Vercel frontend. Use for VM restarts, API or worker releases, fresh PostgreSQL and Redis provisioning, production migrations, or routing and smoke checks.
---

# Deploy the n8n workflow demo

Use the existing **Side Projects** project (`codexsavvy-side-projects`) and VM `side-projects-api` in `us-central1-a`. Caddy serves `api.codexsavvy.com` for n8n and Likeable. The existing Vercel project `n8n` serves `https://n8n.codexsavvy.com` from Root Directory `web`. Preserve the demo's current shared-database behavior and README video.

Prefer connected provider MCP tools or CLIs. Use a provider API from the shell when it is the available authenticated interface. Ask for human help only for missing authorization, interactive sign-in, or a provider step with no usable authenticated tool. Ask for credentials through the secure secret mechanism if needed. Keep secrets in the existing protected VM env files or provider secret settings, and redact them from output.

## Start or inspect the shared VM

Run locally with the authorized Google account.

```bash
gcloud auth list --filter=status:ACTIVE
gcloud billing projects describe codexsavvy-side-projects
gcloud compute instances describe side-projects-api \
  --project=codexsavvy-side-projects --zone=us-central1-a \
  --format='table(name,status,machineType.basename(),networkInterfaces[0].accessConfigs[0].natIP)'
```

For an authorized resume or deployment, run `gcloud compute instances start side-projects-api --project=codexsavvy-side-projects --zone=us-central1-a` if stopped. Use the same e2-micro and its existing standard disk. The ephemeral external IPv4 is billed while the VM runs and may change after a stop/start. Starting the shared VM can resume both apps.

```bash
gcloud compute ssh side-projects-api \
  --project=codexsavvy-side-projects --zone=us-central1-a --tunnel-through-iap
```

On the VM, check `sudo systemctl status n8n-api n8n-worker caddy --no-pager` and inspect runtime users and working directories without printing environment values. Code lives in `/opt/side-projects/n8n`, with units running from `server/` and `worker/`. Bun was installed at `/usr/local/bin/bun`. For resume-only with the same data services, reuse the installed release and proceed to routing and checks. When deploying with new data services, follow the provisioning and cutover steps below even if the application code is unchanged.

## Release changed API or worker code

1. Select the intended commit. Run the affected TypeScript checks and build `web/` if it changed. Test and build on the workstation or CI to avoid memory pressure on the VM. Archive the selected commit's `server/` and `worker/` with `git archive`, then upload with `gcloud compute scp --tunnel-through-iap` using the same project and zone. Inspect and unpack into scratch first, and preserve a rollback copy of the installed code.
2. Preserve the protected `server/.env` and `worker/.env` during a code-only release. For new instances, prepare the replacement environment using the provisioning section below. Integration credentials are optional for a manual-trigger smoke test. Leave shared provider API keys unset unless the user specifically needs them.
3. Prepare the candidate with `bun install --frozen-lockfile` in both `server/` and `worker/` as the runtime account. From the candidate's `server/`, with the protected production env available, run the repository-pinned Prisma CLI. Check migration status, apply pending migrations, generate the client, and verify status again.

   ```bash
   bunx --no-install prisma migrate status
   bunx --no-install prisma migrate deploy
   bunx --no-install prisma generate
   bunx --no-install prisma migrate status
   ```

   The first status can report pending migrations and exit nonzero. Confirm the Aiven target and distinguish pending work from failed or divergent history before deploying. Production uses committed migrations, including the workflow-column backfill, so keep `db push`, `migrate dev`, and database resets out of this workflow. If a migration has failed, inspect the actual schema and migration history before any resolution. If a new migration is incompatible with the active app, quiesce the API and worker before applying it.
4. Sync only `server/` and `worker/` into the existing deployment, preserving protected env files and runtime state. Preview the sync. Install locked dependencies and generate Prisma in the final server directory if candidate artifacts were excluded. Restart `n8n-api` and `n8n-worker` only after migrations and generation succeed. Check `curl -fsS http://127.0.0.1:8000/` and both unit statuses. If a restart fails, inspect logs and restore previous code only if it is compatible with the resulting schema. Keep DB recovery separate from a code rollback.

## Provision fresh PostgreSQL and Redis

For a new deployment, provision a fresh Aiven PostgreSQL service and a fresh Upstash Redis database in the intended accounts. Use the authenticated provider MCPs or CLIs to create or select the instances for this deployment and retrieve their connection details. Use the newly selected instances as the source of truth for endpoints and credentials.

- In the candidate's protected `server/.env`, set `DATABASE_URL` to the new PostgreSQL connection string with TLS. Set `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` for enqueue, and set `REDIS_URL` to the same Upstash database's TLS TCP URL (`rediss://`) for pub/sub. Put the same `REDIS_URL` in `worker/.env` for blocking pops and status publishing. Test REST and TCP connectivity from the VM without printing credentials.
- Verify the PostgreSQL target, then run the pinned Prisma migration and client generation sequence from `server/` against that target. On an empty database, `migrate deploy` applies the entire committed history in order. The first status can report that migration history has not been initialized. Require a clean post-migration status.
- If existing workflows, credentials, or execution history must carry over, restore and verify a PostgreSQL backup on the new target, including its Prisma migration history, before applying pending migrations. If queued Redis jobs must finish, pause new submissions and drain the old queue before cutover.
- Stop `n8n-api` and `n8n-worker` before installing the replacement env files together. Start both units and run the disposable manual-workflow and WebSocket checks below to prove the API, worker and frontend use the new services end to end. Keep the old instances available until cutover checks pass when replacing live services.

## Refresh DNS and frontend routing

- Re-read the current external IPv4 from `gcloud compute instances describe` after start. Compare it with `dig @ns69.domaincontrol.com +short api.codexsavvy.com A`. If different, update only the existing GoDaddy A record `api` for `codexsavvy.com`. Prefer authenticated GoDaddy MCP or the DNS API via CLI. If neither is usable, have the owner sign in or edit that single record in GoDaddy DNS. Verify the authoritative answer and public DNS. Leave the frontend CNAMEs in place.
- Caddy's existing HTTPS site in `/etc/caddy/Caddyfile` strips `/n8n` with `handle_path /n8n/*`, proxies to `127.0.0.1:8000`, forwards WebSocket upgrades and provides the CORS origin `https://n8n.codexsavvy.com`. The app listens on all interfaces, so keep 8000 off public ingress. Keep SSH through IAP and preserve the Likeable handler. If editing Caddy is required, save the prior file, run `sudo caddy validate --config /etc/caddy/Caddyfile --adapter caddyfile`, then reload `caddy` with systemd.
- Vercel production uses `NEXT_PUBLIC_BACKEND_URL=https://api.codexsavvy.com/n8n` and `NEXT_PUBLIC_WS_URL=wss://api.codexsavvy.com/n8n`, without trailing slashes. The frontend embeds these at build time. A VM IP change alone needs only DNS. For a frontend or env release, use Vercel MCP or CLI to verify the existing project, root directory and alias. Update production env if needed, then rebuild through the existing Git integration or link from the repo root and run `vercel deploy --prod`. Verify the production alias points to the intended deployment.

## Verify

- Check HTTP success at `https://n8n.codexsavvy.com/`, `https://api.codexsavvy.com/n8n/`, and `https://api.codexsavvy.com/n8n/workflows`. Check the API's CORS preflight from the frontend origin. Avoid printing workflow or credential data.
- Create one disposable workflow, verify it can be listed and opened, and if testing execution, run a manual-only workflow. Verify the WebSocket at `wss://api.codexsavvy.com/n8n/?workflowId=<test-id>` and check that the worker delivers an execution update. Delete only the test workflow created by this check. Run external-integration nodes only with the user's test credentials and intended destinations.
- Check `sudo journalctl -u n8n-api -u n8n-worker -u caddy -b --since '10 minutes ago' --no-pager` for Prisma, Redis, WebSocket or gateway errors. After shared DNS or gateway changes, check Likeable's `https://api.codexsavvy.com/likeable/health`. Report the commit, IP/DNS result, migration status, smoke checks and any remaining blocker.
