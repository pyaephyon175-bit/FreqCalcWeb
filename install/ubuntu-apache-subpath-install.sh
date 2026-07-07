#!/usr/bin/env bash
#
# Install Frequency Calculator alongside Zabbix (Apache subpath mode)
# Does NOT disable Zabbix or the default Apache site.
#
# Result:
#   http://SERVER_IP/zabbix/   -> Zabbix (unchanged)
#   http://SERVER_IP/freqcalc/ -> Frequency Calculator
#
# Usage:
#   cd /path/to/FreqCalcWeb
#   chmod +x install/ubuntu-apache-subpath-install.sh
#   sudo ./install/ubuntu-apache-subpath-install.sh

set -euo pipefail

INSTALL_DIR="${INSTALL_DIR:-/var/www/freqcalc-web}"
CONF_NAME="freqcalc-web.conf"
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

info "Installing Frequency Calculator (subpath /freqcalc) — Zabbix is not modified"
info "Source: $SOURCE_DIR"
info "Web root: $INSTALL_DIR"

apt-get update -qq
DEBIAN_FRONTEND=noninteractive apt-get install -y apache2
a2enmod headers alias >/dev/null 2>&1 || true

APP_FILES=(
    index.html styles.css app.js frequencyCalculator.js
    basicProfileManager.js cncCalculator.js manifest.json
)

mkdir -p "$INSTALL_DIR"
for f in "${APP_FILES[@]}"; do
    [[ -f "$SOURCE_DIR/$f" ]] || { error "Missing: $SOURCE_DIR/$f"; exit 1; }
    cp "$SOURCE_DIR/$f" "$INSTALL_DIR/"
done

chown -R www-data:www-data "$INSTALL_DIR"
chmod -R a+rX "$INSTALL_DIR"

cp "$SCRIPT_DIR/apache-freqcalc-subpath.conf" "/etc/apache2/conf-available/$CONF_NAME"
a2enconf "$CONF_NAME" >/dev/null

if apache2ctl configtest; then
    systemctl reload apache2
    info "Apache reloaded"
else
    error "Apache config test failed"
    exit 1
fi

IP="$(hostname -I 2>/dev/null | awk '{print $1}' || echo 'localhost')"
echo ""
echo "=============================================="
echo " Installed alongside Zabbix (no changes to it)"
echo "=============================================="
echo ""
echo "  Zabbix:       http://${IP}/zabbix/"
echo "  FreqCalc:     http://${IP}/freqcalc/"
echo ""
echo "  Files:        $INSTALL_DIR"
echo "  Apache conf:  /etc/apache2/conf-available/$CONF_NAME"
echo ""
