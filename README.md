# SocialMediaScraper for Fish

Search a dated social-data API catalog, inspect required inputs, and preview a JSON request directly from Fish. This **offline planning interface** uses the real [SocialMediaScraper](https://socialmediascraper.org/) stdio MCP client. It does not scrape data, execute API requests, or require an API key.

## Requirements and installation

Linux x64, Node.js >=20, `tar`, and Fish with [Fisher 4.4.8](https://github.com/jorgebucaran/fisher). Other operating systems and architectures are unsupported by this package version. Normal GitHub HTTPS access is needed for installation and explicit setup. No npm install, lifecycle scripts, shell-profile edits, global Node modules, or new SDK implementation are required.

```fish
fisher install shisan12323/socialmediascraper.fish
socialmediascraper setup
```

Setup downloads a fixed dependency-complete 3,191,548-byte [MIT client bundle](https://github.com/shisan12323/proto-socialmediascraper-mcp/releases/tag/v0.1.1) from GitHub, verifies SHA256 `d3c9416421430b08efc1021b1fad5f8aa619a71c19704fde6d068b75203e9495`, validates all 13 original client files, the launcher/locks/smoke test and eight production dependencies with license texts. It never runs npm. The first valid command also performs setup if needed; completion never does. Downloads have a 60-second bound; archive operations have a 15-second SIGKILL bound.

The cache defaults to `$XDG_CACHE_HOME/socialmediascraper-fish/0.1.1-linux-x64` or `~/.cache/socialmediascraper-fish/0.1.1-linux-x64`. Set `SOCIALMEDIASCRAPER_FISH_CACHE` to an empty, dedicated user-owned path to choose another. An unknown cache or a modified fixed client, launcher, lock, or dependency metadata causes an error and is not overwritten. After setup, dependency payload files are not individually rehashed; keep this user-owned cache private and trusted.

## Search → inspect → preview

```fish
socialmediascraper search 'instagram profile' 3
socialmediascraper inspect tiktok_profile
socialmediascraper preview tiktok_profile '{"handle":"example"}'
```

`search` accepts a query and optional integer limit 1–20. `inspect` accepts one exact operation ID. `preview` accepts an operation ID and one JSON **object** containing parameters. Outputs are the actual client's JSON records on stdout; errors go to stderr with a nonzero exit status. Every successful result must report `request_sent: false`. The `example` handle is synthetic, not a real user-data result. No sample provider response or customer success is claimed.

After setup, press Tab after `socialmediascraper inspect ` or `socialmediascraper preview ` to complete IDs from the local catalog. This is a dated 197-operation snapshot; it is not a live endpoint discovery service. Catalog metadata, authentication requirements and prices may drift: check the [current provider documentation](https://socialmediascraper.org/docs/) before any separate paid integration.

The underlying archive is version **0.1.1**; its protocol `serverInfo.version` is **0.1.0**. This wrapper exposes only `search_operations`, `inspect_operation` and `preview_request`. It rejects execution commands before setup, filters the child environment, forces execution off and process budget zero, and does not forward provider keys or `NODE_OPTIONS`. The fourth underlying tool, `execute_request`, is deliberately absent from this Fish interface.

## Cost and limitations

The adapter and this plugin are MIT software. The independent data service is paid: separate account, API key, prepaid credits and explicit opt-in/current price approval would be needed in a separate execution integration. None are supplied or tested here. A process budget is not an account-level billing cap. No provider/model/paid data call is made by this interface.

Malformed JSON, unknown operation IDs, missing parameters, changed package bytes, unsupported OS/CPU or missing Node are errors; they do not trigger a fallback data request. Cached code is an ordinary user-owned executable dependency; do not install an untrusted fork or share a writable cache with untrusted users. Transport output is bounded to 4 MiB and each local MCP reply to 15 seconds.

## Update and removal

```fish
fisher update shisan12323/socialmediascraper.fish
fisher remove shisan12323/socialmediascraper.fish
```

Fisher removes plugin functions and completions. The separately downloaded client cache remains; inspect and remove your dedicated cache manually if desired. This package does not edit your global shell profile. Fisher itself manages its own plugin metadata.

## Verification and scope

The repository includes a public manual Ubuntu24.04 workflow for actual Fisher Git-commit install, fixed bundle integrity, real stdio search/inspect/Unicode preview, 197 completions, tamper rejection, the original 18 MCP assertions, and native Fisher removal. A second phase runs inside a real empty Linux network namespace. **Actual Linux x64 verification passed:** [run 47096271002](https://github.com/shisan12323/socialmediascraper.fish/actions/runs/47096271002) at source `c2c126af710bae977995cc9e08e957289d343be1` using fish, version 3.7.0, Fisher 4.4.8 and Node v22.23.5. All 20 integration checkpoints and the separate original 18 MCP assertions passed. The four earlier failures are preserved; they exposed archive-prefix handling, an unnecessary incorrectly typed optional preview field, URL-encoding test expectations, and the test harness's use of `--no-config` (which disables Fisher's universal-variable state). The successful test uses normal Fish with an isolated XDG config directory and never repurposes HOME. This README-only update does not change the tested plugin files. No curated-list acceptance, non-Linux support, hosted client OAuth or paid API execution is implied.

For full MCP installation, see the [original MIT adapter](https://github.com/aistudio12/socialmediascraper-mcp-node) and [20 scenario guides](https://github.com/aistudio12/socialmediascraper-mcp/blob/724ae6103d7f12b5212e3e60ad5399f2b64fd36e/docs/skills/index.md). This interface is an original Fish integration prepared with AI assistance on behalf of SocialMediaScraper; it preserves the upstream client, dependencies, licenses and provenance rather than relabeling Skills as a new SDK.
