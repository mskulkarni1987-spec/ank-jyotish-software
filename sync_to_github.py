import os
import sys
import base64
import json
import urllib.request
import urllib.error
import subprocess

REPO_OWNER = "mskulkarni1987-spec"
REPO_NAME = "ank-jyotish-software"
REPO_URL = f"https://github.com/{REPO_OWNER}/{REPO_NAME}.git"
BRANCH = "main"

# Files to sync to GitHub
SYNC_FILES = [
    "index.html",
    "styles.css",
    "app.js",
    "data.js",
    "manifest.json",
    "sw.js",
    "logo.png",
    "logo.svg",
    "icon.ico",
    "icon-144.png",
    "icon-192.png",
    "icon-512.png",
    "README.md",
    ".gitignore",
    "app.py",
    "serve_mobile.py",
    "mobile_connect.html"
]

def try_git_push():
    """Try to push using local git if available."""
    try:
        subprocess.run(["git", "--version"], check=True, stdout=subprocess.PIPE, stderr=subprocess.PIPE)
    except Exception:
        return False
    
    print("[INFO] Git सापडला आहे. Git द्वारे पुश करत आहोत...")
    try:
        if not os.path.exists(".git"):
            subprocess.run(["git", "init"], check=True)
            subprocess.run(["git", "remote", "add", "origin", REPO_URL], check=False)
        subprocess.run(["git", "branch", "-M", BRANCH], check=True)
        subprocess.run(["git", "add", "."], check=True)
        subprocess.run(["git", "commit", "-m", "वास्तुसौख्यम अंक ज्योतिष सॉफ्टवेअर अद्यतन"], check=False)
        res = subprocess.run(["git", "push", "-u", "origin", BRANCH], capture_output=True, text=True)
        if res.returncode == 0:
            print("[SUCCESS] सर्व फाईल्स Git द्वारे यशस्वीरित्या GitHub वर अपलोड झाल्या!")
            return True
        else:
            print(f"[NOTE] Git push संदेश: {res.stderr}")
            return False
    except Exception as e:
        print(f"[NOTE] Git पुश त्रुटी: {e}")
        return False

def upload_via_github_api(token):
    """Upload files directly via GitHub REST API."""
    print(f"\n[INFO] GitHub REST API द्वारे {REPO_OWNER}/{REPO_NAME} वर फाईल्स अपलोड करत आहोत...")
    headers = {
        "Authorization": f"Bearer {token}",
        "Accept": "application/vnd.github.v3+json",
        "User-Agent": "VastuSaukhyam-Sync"
    }

    base_dir = os.path.dirname(os.path.abspath(__file__))
    success_count = 0
    fail_count = 0

    for filename in SYNC_FILES:
        filepath = os.path.join(base_dir, filename)
        if not os.path.exists(filepath):
            continue

        try:
            with open(filepath, "rb") as f:
                content_bytes = f.read()
            encoded_content = base64.b64encode(content_bytes).decode("utf-8")

            # Check if file already exists to get SHA
            api_url = f"https://api.github.com/repos/{REPO_OWNER}/{REPO_NAME}/contents/{filename}"
            sha = None
            req = urllib.request.Request(api_url, headers=headers)
            try:
                with urllib.request.urlopen(req) as resp:
                    data = json.loads(resp.read().decode())
                    sha = data.get("sha")
            except urllib.error.HTTPError as e:
                if e.code != 404:
                    pass

            payload = {
                "message": f"Update {filename} (वास्तुसौख्यम अंक ज्योतिष)",
                "content": encoded_content,
                "branch": BRANCH
            }
            if sha:
                payload["sha"] = sha

            put_req = urllib.request.Request(
                api_url,
                data=json.dumps(payload).encode("utf-8"),
                headers=headers,
                method="PUT"
            )
            with urllib.request.urlopen(put_req) as resp:
                if resp.status in (200, 201):
                    print(f"  [OK] {filename} यशस्वीरित्या अपलोड झाला.")
                    success_count += 1
                else:
                    print(f"  [!] {filename}: Status {resp.status}")
        except Exception as err:
            print(f"  [ERROR] {filename} अपलोड करताना त्रुटी: {err}")
            fail_count += 1

    print(f"\n[SUMMARY] एकूण यशस्वी: {success_count}, अपयशी: {fail_count}")

def main():
    print("=" * 60)
    print("  वास्तुसौख्यम अंक ज्योतिष - GitHub ऑटो-अपलोड साधन")
    print("=" * 60)
    
    # 1. Try Git Push first
    if try_git_push():
        return

    # 2. If Git is not configured or failed, check for token
    token_file = os.path.join(os.path.dirname(os.path.abspath(__file__)), ".github_token")
    token = None
    if os.path.exists(token_file):
        with open(token_file, "r") as tf:
            token = tf.read().strip()

    if not token and len(sys.argv) > 1:
        token = sys.argv[1].strip()

    if not token:
        print("\n[मार्गदर्शन]")
        print("GitHub वर ऑटोमॅटिक अपलोड करण्यासाठी 1 GitHub Personal Access Token (PAT) आवश्यक आहे.")
        print("कृपया तुमचा GitHub Token प्रविष्ट करा:")
        try:
            token = input("GitHub Token: ").strip()
        except EOFError:
            pass

    if token:
        with open(token_file, "w") as tf:
            tf.write(token)
        upload_via_github_api(token)
    else:
        print("\n[सूचना] कोणताही Token मिळाला नाही. कृपया VastuSaukhyam_GitHub_Upload.zip मॅन्युअली GitHub वर टाका.")

if __name__ == "__main__":
    main()
