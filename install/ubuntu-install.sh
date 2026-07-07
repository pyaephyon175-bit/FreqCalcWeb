#!/usr/bin/env bash
#
# Install Frequency Calculator (FreqCalcWeb) on Ubuntu 24.04 LTS
# Usage:
#   cd /path/to/FreqCalcWeb
#   chmod +x install/ubuntu-install.sh
#   sudo ./install/ubuntu-install.sh
#
# Optional environment variables:
#   INSTALL_DIR=/var/www/freqcalc-web   # web root
#   LISTEN_PORT=80                      # nginx listen port (edit config after if not 80)
#   ENABLE_UFW=1                        # open port 80 in ufw if ufw is active

set -euo pipefail

INSTALL_DIR="${INSTALL_DIR:-/var/www/freqcalc-web}"
SITE_NAME="freqcalc-web"
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SOURCE_DIR="$(cd "$SCRIPT_DIR/.." && pwd)"

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

info()  { echo -e "${GREEN}[INFO]${NC} $*"; }
warn()  { echo -e "${YELLOW}[WARN]${NC} $*"; }
error() { echo -e "${RED}[ERROR]${NC} $*" >&2; }

if [[ "${EUID:-$(id -u)}" -ne 0 ]]; then
    error "This script must be run as root. Try: sudo $0"
    exit 1
fi

if ! grep -qi 'ubuntu' /etc/os-release 2>/dev/null; then
    warn "This script is intended for Ubuntu. Continuing anyway..."
fi

info "Installing Frequency Calculator from: $SOURCE_DIR"
info "Web root: $INSTALL_DIR"

# --- packages ---
info "Updating package index..."
apt-get update -qq

info "Installing nginx..."
DEBIAN_FRONTEND=noninteractive apt-get install -y nginx

# --- deploy files ---
info "Creating install directory..."
mkdir -p "$INSTALL_DIR"

APP_FILES=(
    index.html
    styles.css
    app.js
    frequencyCalculator.js
    basicProfileManager.js
    cncCalculator.js
    manifest.json
)

for f in "${APP_FILES[@]}"; do
    if [[ ! -f "$SOURCE_DIR/$f" ]]; then
        error "Missing required file: $SOURCE_DIR/$f"
        exit 1
    fi
    cp "$SOURCE_DIR/$f" "$INSTALL_DIR/"
done

chown -R www-data:www-data "$INSTALL_DIR"
chmod -R a+rX "$INSTALL_DIR"

# --- nginx site ---
info "Configuring nginx..."
cp "$SCRIPT_DIR/nginx-freqcalc.conf" "/etc/nginx/sites-available/$SITE_NAME"

if [[ -L "/etc/nginx/sites-enabled/default" ]]; then
    rm -f /etc/nginx/sites-enabled/default
    info "Disabled default nginx site (freqcalc will be default on port 80)"
fi

ln -sf "/etc/nginx/sites-available/$SITE_NAME" "/etc/nginx/sites-enabled/$SITE_NAME"

if nginx -t; then
    systemctl enable nginx
    systemctl restart nginx
    info "nginx started successfully"
else
    error "nginx configuration test failed"
    exit 1
fi

# --- firewall (optional) ---
if [[ "${ENABLE_UFW:-1}" == "1" ]] && command -v ufw >/dev/null 2>&1; then
    if ufw status 2>/dev/null | grep -q "Status: active"; then
        ufw allow 'Nginx Full' >/dev/null 2>&1 || ufw allow 80/tcp
        info "ufw: allowed HTTP (port 80)"
    fi
fi

# --- summary ---
IP="$(hostname -I 2>/dev/null | awk '{print $1}' || echo 'localhost')"
echo ""
echo "=============================================="
echo " Frequency Calculator installed successfully"
echo "=============================================="
echo ""
echo "  Local:   http://localhost/"
echo "  Network: http://${IP}/"
echo ""
echo "  Files:   $INSTALL_DIR"
echo "  Config:  /etc/nginx/sites-available/$SITE_NAME"
echo "  Logs:    /var/log/nginx/freqcalc-web.*.log"
echo ""
echo "  Reload after updates:  sudo systemctl reload nginx"
echo "  Re-run this script to upgrade app files in place."
echo ""
