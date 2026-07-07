# Ubuntu 24.04 Installation

Deploy **FreqCalcWeb** on Ubuntu 24.04 LTS (Noble Numbat).

## Which web server do you have?

| What you see at `http://server-ip/` | Use this script |
|-------------------------------------|-----------------|
| **Apache** default welcome page | `sudo ./install/ubuntu-apache-install.sh` |
| **nginx** welcome page | `sudo ./install/ubuntu-install.sh` |
| Not sure | Run `systemctl status apache2 nginx` |

Most fresh Ubuntu installs use **Apache2** on port 80. If you see the Apache welcome text, use the **Apache** installer below—not the nginx one.

## Requirements

- Ubuntu 24.04.x
- `sudo` access
- Outbound internet (to install packages)

---

## Quick install with Apache (recommended if you see Apache welcome page)

```bash
cd ~/FreqCalcWeb
chmod +x install/ubuntu-apache-install.sh
sudo ./install/ubuntu-apache-install.sh
```

Then open `http://YOUR_SERVER_IP/` — you should see **Frequency Calculator**, not the Apache test page.

---

## Quick install with nginx

### 1. Copy the project to Ubuntu

**Option A — Git clone** (if the repo is on GitHub/GitLab):

```bash
git clone <your-repo-url> FreqCalcWeb
cd FreqCalcWeb
```

**Option B — Copy from Windows** (SCP from your PC):

```powershell
scp -r D:\Cursor\FreqCalcWeb user@your-server:/home/user/FreqCalcWeb
```

Then on Ubuntu:

```bash
cd ~/FreqCalcWeb
```

### 2. Run the install script

```bash
chmod +x install/ubuntu-install.sh
sudo ./install/ubuntu-install.sh
```

### 3. Open in a browser

- On the server: `http://localhost/`
- From another machine: `http://<server-ip>/`

---

## What the script does

1. Installs **nginx**
2. Copies app files to `/var/www/freqcalc-web`
3. Enables the site config at `/etc/nginx/sites-available/freqcalc-web`
4. Disables the default nginx welcome page (freqcalc becomes the default site on port 80)
5. Starts and enables nginx
6. Opens port 80 in **ufw** if the firewall is active

---

## Manual install (step by step)

```bash
sudo apt update
sudo apt install -y nginx

sudo mkdir -p /var/www/freqcalc-web
sudo cp index.html styles.css app.js frequencyCalculator.js \
        basicProfileManager.js cncCalculator.js manifest.json \
        /var/www/freqcalc-web/

sudo cp install/nginx-freqcalc.conf /etc/nginx/sites-available/freqcalc-web
sudo ln -sf /etc/nginx/sites-available/freqcalc-web /etc/nginx/sites-enabled/
sudo rm -f /etc/nginx/sites-enabled/default

sudo chown -R www-data:www-data /var/www/freqcalc-web
sudo nginx -t
sudo systemctl enable --now nginx
```

---

## Updating the app

After pulling or copying new files:

```bash
cd ~/FreqCalcWeb
sudo ./install/ubuntu-install.sh
```

Or copy files manually and reload:

```bash
sudo cp *.html *.css *.js *.json /var/www/freqcalc-web/
sudo systemctl reload nginx
```

---

## Custom install path

```bash
sudo INSTALL_DIR=/opt/freqcalc sudo ./install/ubuntu-install.sh
```

If you change `INSTALL_DIR`, edit `root` in `install/nginx-freqcalc.conf` before installing, or update `/etc/nginx/sites-available/freqcalc-web` after.

---

## HTTPS (optional, recommended for production)

Use **Certbot** with Let's Encrypt:

```bash
sudo apt install -y certbot python3-certbot-nginx
sudo certbot --nginx -d your.domain.example
```

---

## Troubleshooting

### Still seeing the Apache default welcome page?

Apache is still serving `/var/www/html/index.html`. Fix:

```bash
cd ~/FreqCalcWeb
sudo ./install/ubuntu-apache-install.sh
```

Or manually:

```bash
sudo mkdir -p /var/www/freqcalc-web
sudo cp ~/FreqCalcWeb/*.html ~/FreqCalcWeb/*.css ~/FreqCalcWeb/*.js ~/FreqCalcWeb/manifest.json /var/www/freqcalc-web/
sudo cp ~/FreqCalcWeb/install/apache-freqcalc.conf /etc/apache2/sites-available/freqcalc-web.conf
sudo a2dissite 000-default.conf
sudo a2ensite freqcalc-web.conf
sudo a2enmod headers
sudo apache2ctl configtest
sudo systemctl reload apache2
```

Verify:

```bash
curl -s http://localhost/ | head -5
# Should show: <title>Frequency Calculator - Web App</title>
```

### Other issues

| Issue | Check |
|-------|--------|
| Blank page / 404 | `ls /var/www/freqcalc-web` — all files present? |
| Apache won't reload | `sudo apache2ctl configtest` and `sudo journalctl -u apache2 -n 50` |
| nginx won't start | `sudo nginx -t` and `sudo journalctl -u nginx -n 50` |
| Can't reach from network | `sudo ufw status`, cloud security group allows port 80 |
| Permission errors | `sudo chown -R www-data:www-data /var/www/freqcalc-web` |
| Both Apache and nginx installed | Only one can use port 80; pick one and stop the other |

---

## Dev mode (no nginx)

For quick testing only:

```bash
cd FreqCalcWeb
python3 -m http.server 8000
# http://localhost:8000
```

Not suitable for production (no HTTPS, single-process, stops when the terminal closes).
