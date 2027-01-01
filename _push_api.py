#!/usr/bin/env python3
"""Push the local CNXHKH repo to GitHub using the Git Data API (no git auth needed)."""
import base64
import json
import os
import subprocess
import sys
import urllib.error
import urllib.request

REPO = "DucAnh1105-da/CNXHKH"
ROOT = os.path.dirname(os.path.abspath(__file__))
TOKEN = subprocess.check_output(["gh", "auth", "token"], text=True).strip()
HEADERS = {
    "Authorization": f"Bearer {TOKEN}",
    "Accept": "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
}
SKIP = {".git", "node_modules", "vtab.txt", ".DS_Store"}


def api(method, path, payload=None):
    url = f"https://api.github.com{Repo(path)}"
    data = json.dumps(payload).encode() if payload is not None else None
    req = urllib.request.Request(url, data=data, method=method, headers=HEADERS)
    if data is not None:
        req.add_header("Content-Type", "application/json")
    try:
        with urllib.request.urlopen(req, timeout=30) as r:
            body = r.read()
            return json.loads(body) if body else {}
    except urllib.error.HTTPError as e:
        raise SystemExit(f"{method} {path} -> {e.code} {e.read().decode()[:500]}")


def Repo(path):
    return f"/repos/{REPO}{path}"


def collect(root):
    files = []
    for dirpath, dirnames, filenames in os.walk(root):
        dirnames[:] = [d for d in dirnames if d not in SKIP]
        for fn in filenames:
            if fn == ".DS_Store":
                continue
            full = os.path.join(dirpath, fn)
            rel = os.path.relpath(full, root).replace(os.sep, "/")
            files.append((rel, full))
    return sorted(files)


def blob_sha(full):
    with open(full, "rb") as f:
        content = base64.b64encode(f.read()).decode()
    return api("POST", "/git/blobs", {"content": content, "encoding": "base64"})["sha"]


def build_tree(entries):
    # entries: list of (rel_path, full_path, sha, is_dir)
    dirs = {}
    blobs = []
    for rel, full, sha, is_dir in entries:
        if is_dir:
            dirs.setdefault(rel, [])
        else:
            blobs.append((rel, sha))
    # group by parent directory
    tree_entries = []
    subdirs = {}
    for rel, sha in blobs:
        if "/" in rel:
            parent, name = rel.rsplit("/", 1)
            subdirs.setdefault(parent, []).append((name, full, sha, False))
        else:
            tree_entries.append({"path": rel, "mode": "100644", "type": "blob", "sha": sha})
    # create subtrees for directories recursively
    def make_tree(prefix):
        children = []
        for rel, full, sha, is_dir in entries:
            if is_dir and rel.startswith(prefix + "/"):
                rest = rel[len(prefix) + 1:]
                if "/" in rest:
                    children.append((rest, full, sha, True))
        # simpler: rebuild from files under prefix
        local = [(rel, full, sha, is_dir) for rel, full, sha, is_dir in entries if rel == prefix or rel.startswith(prefix + "/")]
        # flatten direct children
        direct_blobs = []
        sub_trees = {}
        for rel, full, sha, is_dir in local:
            if is_dir:
                sub_trees[rel] = None
            else:
                if "/" not in rel:
                    direct_blobs.append({"path": rel, "mode": "100644", "type": "blob", "sha": sha})
        # handle nested dirs by scanning local entries
        for rel, full, sha, is_dir in local:
            if is_dir and "/" in rel[len(prefix) + 1:]:
                child_prefix = rel
                # create subtree for child_prefix
        return None

    # Simpler robust approach: build recursively from a file list.
    return None


def build(entries, prefix=""):
    """entries: list of (rel_path, full_path, sha, is_dir). Returns tree sha for prefix."""
    direct = []
    subs = {}
    for rel, full, sha, is_dir in entries:
        if is_dir:
            continue
        if prefix:
            if not rel.startswith(prefix + "/"):
                continue
            rest = rel[len(prefix) + 1:]
        else:
            rest = rel
        if "/" in rest:
            parent, name = rest.rsplit("/", 1)
            subs.setdefault(parent, []).append((name, full, sha))
        else:
            direct.append({"path": rest, "mode": "100644", "type": "blob", "sha": sha})
    # subtrees keyed by full relative path from root
    subtree_entries = []
    for parent, children in subs.items():
        # parent is relative to root; build subtree with prefix=parent
        subtree_entries.append(build([(rel, full, sha, False) for rel, full, sha in children], parent))
    # The recursive build above returns a tree sha for the subtree but needs entries for it;
    # instead build subtrees from the original entries with prefix=parent.
    tree_entries = list(direct)
    for parent in subs:
        # find subtree sha by building from entries under parent
        sub = build(entries, parent)
        tree_entries.append({"path": parent.split("/")[-1], "mode": "040000", "type": "tree", "sha": sub})
    return api("POST", "/git/trees", {"tree": tree_entries})["sha"]


def main():
    files = collect(ROOT)
    entries = []
    for rel, full in files:
        entries.append((rel, full, blob_sha(full), False))
    root_tree = build(entries, "")
    commit = api("POST", "/git/git/commits", {
        "message": "Build CNXHKH learning platform: theory, videos, 74 questions, practice/exam, stats",
        "tree": root_tree,
        "author": {"name": "ducanh", "email": "duckanh1105@gmail.com"},
    })
    api("PUT", "/git/refs/heads/main", {"sha": commit["sha"], "force": True})
    print("PUSHED", commit["sha"])


if __name__ == "__main__":
    main()
