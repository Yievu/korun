"""Offline URL and domain analysis backed by the local organization catalog."""

from __future__ import annotations

import ipaddress
import json
import unicodedata
from functools import lru_cache
from pathlib import Path
from urllib.parse import urlsplit

import idna
import tldextract


_CATALOG_PATH = Path(__file__).with_name("catalog.json")
_EXTRACT = tldextract.TLDExtract(
    suffix_list_urls=(), cache_dir=None, include_psl_private_domains=True
)


@lru_cache(maxsize=1)
def _catalog() -> list[dict[str, object]]:
    with _CATALOG_PATH.open(encoding="utf-8") as catalog_file:
        data = json.load(catalog_file)
    organizations = data.get("organizations")
    if not isinstance(organizations, list):
        raise ValueError("invalid_catalog")
    return organizations


def _canonical_host(host: str) -> str:
    if not host:
        raise ValueError("invalid_host")

    # IP literals are valid URL hosts; return their normalized textual form.
    try:
        return ipaddress.ip_address(host).compressed.lower()
    except ValueError:
        pass

    host = host[:-1] if host.endswith(".") else host
    if not host or len(host) > 253:
        raise ValueError("invalid_host")
    try:
        ascii_host = idna.encode(host, uts46=True, std3_rules=True).decode("ascii").lower()
    except (idna.IDNAError, UnicodeError) as exc:
        raise ValueError("invalid_host") from exc
    if len(ascii_host) > 253:
        raise ValueError("invalid_host")
    labels = ascii_host.split(".")
    if any(not label or len(label) > 63 for label in labels):
        raise ValueError("invalid_host")
    return ascii_host


def validate_url(url: str) -> str:
    """Validate an HTTP(S) URL and return its canonical ASCII hostname."""
    if not isinstance(url, str) or not url:
        raise ValueError("invalid_url")
    if any(char.isspace() or unicodedata.category(char) in ("Cc", "Cs") for char in url):
        raise ValueError("invalid_url")
    if "\\" in url:
        raise ValueError("invalid_url")

    try:
        parsed = urlsplit(url)
    except ValueError as exc:
        raise ValueError("invalid_url") from exc
    if parsed.scheme.lower() not in ("http", "https") or not parsed.netloc:
        raise ValueError("invalid_url")
    if parsed.username is not None or parsed.password is not None:
        raise ValueError("invalid_url")
    # Reject an empty explicit port, which urlsplit otherwise accepts.
    authority = parsed.netloc
    if authority.endswith(":"):
        raise ValueError("invalid_port")
    try:
        port = parsed.port
    except ValueError as exc:
        raise ValueError("invalid_port") from exc
    if port is not None and not (0 <= port <= 65535):
        raise ValueError("invalid_port")
    host = parsed.hostname
    if host is None:
        raise ValueError("invalid_host")
    return _canonical_host(host)


def _registrable_domain(hostname: str) -> str:
    try:
        ipaddress.ip_address(hostname)
        return hostname
    except ValueError:
        extracted = _EXTRACT(hostname)
        return extracted.registered_domain or ".".join(hostname.split(".")[-2:]) if "." in hostname else hostname


def _edit_distance_at_most_one(left: str, right: str) -> bool:
    if left == right:
        return True
    if abs(len(left) - len(right)) > 1:
        return False
    if len(left) == len(right):
        # A single adjacent transposition, e.g. "trukiye" for "turkiye" or
        # "akbnak" for "akbank". A plain substitution check misses these
        # because two positions differ while the distance is still one.
        mismatched = [index for index, (a, b) in enumerate(zip(left, right)) if a != b]
        if len(mismatched) == 2:
            first, second = mismatched
            if second == first + 1 and left[first] == right[second] and left[second] == right[first]:
                return True
    if len(left) > len(right):
        left, right = right, left
    i = j = edits = 0
    while i < len(left) and j < len(right):
        if left[i] == right[j]:
            i += 1
            j += 1
        else:
            edits += 1
            if edits > 1:
                return False
            if len(left) == len(right):
                i += 1
                j += 1
            else:
                j += 1
    if j < len(right) or i < len(left):
        edits += 1
    return edits <= 1


_CONFUSABLES = str.maketrans({
    "а": "a", "ɑ": "a", "е": "e", "і": "i", "ı": "i", "ο": "o",
    "р": "p", "с": "c", "х": "x", "у": "y", "ӏ": "l", "ԁ": "d",
    # Cyrillic letters that read as Latin ones in a domain label.
    "к": "k", "т": "t", "м": "m", "н": "h", "в": "b",
    # Greek letters that read as Latin ones in a domain label.
    "α": "a", "ε": "e", "ι": "i", "ν": "v", "ρ": "p", "τ": "t",
})


def _visual_label(label: str) -> str:
    try:
        decoded = idna.decode(label.encode("ascii"))
    except (UnicodeError, idna.IDNAError):
        decoded = label
    return unicodedata.normalize("NFKC", decoded).casefold().translate(_CONFUSABLES)


@lru_cache(maxsize=1)
def _catalog_index():
    """Build exact-host and brand-root indexes once from the bundled catalog."""
    exact_hosts: dict[str, dict[str, object]] = {}
    roots: list[tuple[tuple[str, ...], str, dict[str, object], str]] = []
    for record in _catalog():
        approved = record.get("approved_hosts", [])
        for exact in approved if isinstance(approved, list) else []:
            if not isinstance(exact, str):
                continue
            exact_hosts[exact] = record
            root = _registrable_domain(exact)
            root_label = _EXTRACT(exact).domain or root.split(".")[0]
            labels = tuple(exact.split("."))
            if labels and labels[0] == "www":
                labels = labels[1:]
            roots.append((labels, root, record, root_label))
    return exact_hosts, tuple(roots)


def _suspicion(hostname: str, domain: str) -> tuple[str, dict[str, object]] | None:
    labels = hostname.split(".")
    _, roots = _catalog_index()
    official_domains = {official_domain for _, official_domain, _, _ in roots}
    # Find an official hostname embedded to the left of a different registrable
    # domain, as in the deceptive example in PLAN.md.
    for official_labels, official_domain, record, _ in roots:
        if domain == official_domain or len(labels) <= len(official_labels):
            continue
        width = len(official_labels)
        if any(tuple(labels[i:i + width]) == official_labels for i in range(len(labels) - width + 1)):
            return "brand_in_subdomain", record

    if domain in official_domains:
        return None

    candidate = domain.split(".")[0]
    normalized_candidate = _visual_label(candidate)
    for _, official_domain, record, brand_label in roots:
        if domain == official_domain:
            continue
        normalized_brand = _visual_label(brand_label)
        if not normalized_brand:
            continue
        # An exact visual match on a domain that is not the official one is a
        # spoof at any label length: Cyrillic "рtt" and plain "ptt.com" both
        # read as PTT while the institution uses ptt.gov.tr.
        if normalized_candidate == normalized_brand:
            return "lookalike_domain", record
        # Fuzzy matches stay limited to longer brands, where one edit is
        # unlikely to be a different real institution.
        if len(normalized_brand) >= 6 and _edit_distance_at_most_one(
            normalized_candidate, normalized_brand
        ):
            return "lookalike_domain", record
    return None

def analyze_url(url: str) -> dict[str, str | None]:
    """Classify a URL using exact catalog matches and conservative local rules."""
    hostname = validate_url(url)
    domain = _registrable_domain(hostname)
    exact_hosts, _ = _catalog_index()
    record = exact_hosts.get(hostname)
    if record is not None:
        return {
            "status": "official",
            "hostname": hostname,
            "domain": domain,
            "reason": "catalog_exact_host",
            "organization": record.get("name") if isinstance(record.get("name"), str) else None,
            "source": record.get("source") if isinstance(record.get("source"), str) else None,
            "verified_at": record.get("verified_at") if isinstance(record.get("verified_at"), str) else None,
        }
    suspicion = _suspicion(hostname, domain)
    reason, matched_record = suspicion if suspicion else ("not_in_catalog", None)
    return {
        "status": "suspicious" if suspicion else "unknown",
        "hostname": hostname,
        "domain": domain,
        "reason": reason,
        "organization": matched_record.get("name") if matched_record and isinstance(matched_record.get("name"), str) else None,
        "source": matched_record.get("source") if matched_record and isinstance(matched_record.get("source"), str) else None,
        "verified_at": matched_record.get("verified_at") if matched_record and isinstance(matched_record.get("verified_at"), str) else None,
    }
