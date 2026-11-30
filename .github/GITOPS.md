# Publish → dispatch → Flux

The source repository/package remain public. Kubernetes manifests live only in private `neoscrib/homelab-gitops`, under `apps/roll-and-read`; the source `k8s/` directory and old manual apply instructions are retired.

On main, `.github/workflows/docker.yml` runs tests, publishes the linux/amd64 GHCR image with its full-SHA tag, then passes **app: roll-and-read** and that successful publish job's actual tag output to the private GitOps worker via `workflow_dispatch`. PRs run tests only. No private reusable workflow is loaded by this public repository, and no cluster credential is used.

The publisher needs repository Actions Secret **HOMELAB_GITOPS_DISPATCH_TOKEN**: a fine-grained PAT limited to **neoscrib/homelab-gitops**, with **Actions: Read and write**. The token only triggers the private worker; it is never sent as a dispatch input. That worker uses its own `GITHUB_TOKEN` with Contents write, validates the mapped overlay, and commits only its image-selection manifest. No cross-repo Contents-write permission is needed on the dispatch PAT.

Configure the Secret from the GitHub UI or a secure file through stdin:

```sh
gh secret set HOMELAB_GITOPS_DISPATCH_TOKEN --repo neoscrib/roll-and-read < /secure/path/to/token-file
```

The shared worker/mapping must be on GitOps main and Actions enabled before publishing. Accepted dispatch means queued, not deployed: verify the **Dispatch deployed image update** run in GitOps, its image commit, Flux's current revision and https://rr.myapps.dev. Roll and Read browser progress remains localStorage and is not cleared by deployment.

Use unique full-SHA tags, never retag one. An already-selected tag is a no-op; a changed tag clears the old digest. Concurrent different-app updates are retried; a competing same-app tag update fails rather than overwriting it. Roll back by reverting the GitOps image-selection commit, keeping previous GHCR artifacts. Never reapply the retired source manifest alongside Flux.

[Shared updater, app mapping, access and retry details](https://github.com/neoscrib/homelab-gitops/blob/main/docs/image-updates.md).
