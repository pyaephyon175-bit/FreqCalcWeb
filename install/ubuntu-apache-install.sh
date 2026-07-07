#!/usr/bin/env bash
#
# Install Frequency Calculator on Ubuntu 24.04 with Apache2
# Use this when Apache is already serving port 80 (default Ubuntu welcome page).
#
# Usage:
#   cd /path/to/FreqCalcWeb
#   chmod +x install/ubuntu-apache-install.sh
#   sudo ./install/ubuntu-apache-install.sh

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
    error "Run as root: sudo $0"
    exit 1
fi

info "Installing Frequency Calculator (Apache) from: $SOURCE_DIR"
info "Web root: $INSTALL_DIR"

info "Updating packages..."
apt-get update -qq

info "Installing Apache and headers module..."
DEBIAN_FRONTEND=noninteractive apt-get install -y apache2
a2enmod headers >/dev/null 2>&1 || true

APP_FILES=(
    index.html
    styles.css
    app.js
    frequencyCalculator.js
    basicProfileManager.js
    cncCalculator.js
    manifest.json
)

info "Deploying application files..."
mkdir -p "$INSTALL_DIR"
for f in "${APP_FILES[@]}"; do
    if [[ ! -f "$SOURCE_DIR/$f" ]]; then
        error "Missing: $SOURCE_DIR/$f"
        exit 1
    fi
    cp "$SOURCE_DIR/$f" "$INSTALL_DIR/"
done

chown -R www-data:www-data "$INSTALL_DIR"
chmod -R a+rX "$INSTALL_DIR"

info "Configuring Apache site..."
cp "$SCRIPT_DIR/apache-freqcalc.conf" "/etc/apache2/sites-available/${SITE_NAME}.conf"

# Disable default Apache welcome site so freqcalc is served on http://server-ip/
a2dissite 000-default.conf >/dev/null 2>&1 || true
a2ensite "${SITE_NAME}.conf"

if apache2ctl configtest; then
    systemctl enable apache2
    systemctl reload apache2
    info "Apache reloaded successfully"
else
    error "Apache configuration test failed"
    exit 1
fi

if [[ "${ENABLE_UFW:-1}" == "1" ]] && command -v ufw >/dev/null 2>&1; then
    if ufw status 2>/dev/null | grep -q "Status: active"; then
        ufw allow 'Apache Full' >/dev/null 2>&1 || ufw allow 80/tcp
        info "ufw: allowed HTTP (port 80)"
    fi
fi

IP="$(hostname -I 2>/dev/null | awk '{print $1}' || echo 'localhost')"
echo ""
echo "=============================================="
echo " Frequency Calculator installed (Apache)"
echo "=============================================="
echo ""
echo "  Local:   http://localhost/"
echo "  Network: http://${IP}/"
echo ""
echo "  Files:   $INSTALL_DIR"
echo "  Config:  /etc/apache2/sites-available/${SITE_NAME}.conf"
echo ""
echo "  Default Apache welcome page has been disabled."
echo "  Re-run this script to upgrade app files."
echo ""
