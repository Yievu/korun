<p align="center">
  <img src="assets/brand/korun-cover.webp" width="100%" alt="Korun — Four snowy owls on an Arctic shore beside the owl and padlock emblem">
</p>

<p align="center"><strong>Find a site and see where its links lead before you click.</strong></p>
<p align="center">
  <a href="README.tr.md">Türkçe</a> ·
  <a href="#setup">Setup</a> ·
  <a href="docs/API.md">API</a> ·
  <a href="CONTRIBUTING.md">Contributing</a> ·
  <a href="PLAN.md">Roadmap (TR)</a>
</p>

**Korun** is a self-hosted search engine with a Turkish and English interface. It collects web results through [SearXNG](https://docs.searxng.org/), compares each hostname against a [directory of organizations in Türkiye](korun/catalog.json), and explains possible impersonation attempts.

## Try it offline

Download the repository and open [korun/web/index.html](korun/web/index.html) in your browser. Switch the interface to English. Under **Organizations**, try `kargo takip`, `GİB` or `e-Devlet giriş`. The directory runs in your browser. Opening a result takes you to the organization’s website.

Open **How it works** and try the sample search. Select **Why?** to see the matching rule and the source for a directory entry.

| Hostname | Label | Explanation |
| --- | --- | --- |
| `www.turkiye.gov.tr` | **Official domain** | The full hostname matches the e-Devlet entry. |
| `turkiye.gov.tr.giris.example` | **Suspicious** | The address starts with a familiar name, but the registered domain is **giris.example**. |
| `vatandas-rehberi.example` | **Unknown** | Neither a directory entry nor a similarity rule matched. |

The sample uses offline fixtures. In a live search, Korun asks you to confirm before opening a suspicious link. An exact hostname match cannot guarantee the safety of a page’s contents.

## Setup

Start the local server to search the web and check pasted links. On Linux, install Docker with Compose, curl, OpenSSL and xdg-open. From the repository root, run

```sh
./baslat.sh
```

The launcher creates a secret in `.env` if the file is missing, starts the services and opens [127.0.0.1:8000](http://127.0.0.1:8000/). If Docker is unavailable, it opens the offline directory. Run `./tools/install-linux.sh` to add Korun to your application menu. Stop the services with `docker compose down`.

<details>
<summary>Start Docker Compose manually</summary>

In a POSIX shell with Docker Compose and OpenSSL, run these commands from the project root. If you already have a `.env` file, check that it defines `SEARXNG_SECRET`.

```sh
if [ ! -e .env ]; then
  (umask 077 && secret=$(openssl rand -hex 32) && printf 'SEARXNG_SECRET=%s\n' "$secret" > .env)
fi
docker compose up --build -d
```

[Open Korun](http://127.0.0.1:8000/) or [check readiness](http://127.0.0.1:8000/ready). The first start may take a few minutes while Docker pulls the images.

</details>

## Where does my query go?

| Action | Data flow |
| --- | --- |
| **Organizations** | The browser searches its local copy of the directory. Your query stays on your device. |
| **Web** | Korun sends the query through SearXNG to external search engines. Safe Search is on by default and asks supported engines to filter adult content. |
| **Link check** | Paste a URL starting with `https://`, `http://` or `www.`. Your Korun server checks the hostname without visiting the destination. |

Korun keeps no search history. External search engines and sites you visit have their own privacy policies. Content filters can miss results.

---

<p align="center">
  <a href="assets/brand/README.md"><img src="assets/brand/korun-192.png" width="60" height="60" alt="Korun app icon"></a><br>
  <a href="assets/brand/README.md">Icons and artwork</a> · <a href="CONTRIBUTING.md">Add an organization</a>
</p>
