# Running FreqCalcWeb with Zabbix on Apache

Zabbix and Frequency Calculator can share **one Apache server**. Choose the layout that fits how you access the server.

## Typical Zabbix URL

Zabbix on Ubuntu usually lives at:

```text
http://SERVER_IP/zabbix/
```

FreqCalc should be added **without** disabling Zabbix or its Apache config.

---

## Option 1 — Subpath (recommended for IP-only access)

| URL | App |
|-----|-----|
| `http://SERVER_IP/zabbix/` | Zabbix (unchanged) |
| `http://SERVER_IP/freqcalc/` | Frequency Calculator |

**Install:**

```bash
cd ~/FreqCalcWeb
chmod +x install/ubuntu-apache-subpath-install.sh
sudo ./install/ubuntu-apache-subpath-install.sh
```

This adds an Apache `Alias` only. It does **not** run `a2dissite 000-default` and does **not** touch Zabbix files.

**Manual equivalent:**

```bash
sudo mkdir -p /var/www/freqcalc-web
sudo cp ~/FreqCalcWeb/{index.html,styles.css,app.js,frequencyCalculator.js,basicProfileManager.js,cncCalculator.js,manifest.json} /var/www/freqcalc-web/
sudo cp ~/FreqCalcWeb/install/apache-freqcalc-subpath.conf /etc/apache2/conf-available/freqcalc-web.conf
sudo a2enmod headers alias
sudo a2enconf freqcalc-web
sudo apache2ctl configtest
sudo systemctl reload apache2
```

**Verify:**

```bash
curl -s http://localhost/freqcalc/ | grep -i title
# <title>Frequency Calculator - Web App</title>
```

> Use the trailing slash: `http://SERVER_IP/freqcalc/`

---

## Option 2 — Different hostnames (best for production)

| Hostname | App |
|----------|-----|
| `zabbix.example.com` | Zabbix (existing vhost) |
| `freqcalc.example.com` | Frequency Calculator |

1. Point both DNS A records to the same server IP.
2. Deploy app files to `/var/www/freqcalc-web`.
3. Enable a dedicated vhost:

```bash
sudo cp ~/FreqCalcWeb/install/apache-freqcalc-vhost.conf /etc/apache2/sites-available/freqcalc-web.conf
# Edit ServerName to your real hostname:
sudo nano /etc/apache2/sites-available/freqcalc-web.conf
sudo a2ensite freqcalc-web.conf
sudo a2enmod headers
sudo apache2ctl configtest
sudo systemctl reload apache2
```

Apache picks the vhost by `Host` header. Zabbix keeps its own `ServerName`.

---

## Option 3 — FreqCalc at root `/` (only if Zabbix stays at `/zabbix`)

Use this **only** if Zabbix is already at `/zabbix/` and nothing important uses `/`.

```bash
sudo ./install/ubuntu-apache-install.sh
```

That script disables `000-default.conf` and serves FreqCalc at `http://SERVER_IP/`. Zabbix at `/zabbix/` still works because Zabbix config is usually a separate `Alias`, not the default document root.

**Do not use** the root install if Zabbix is configured as the default vhost for `/`.

---

## How Apache decides what to serve

```text
Request: http://10.0.0.5/zabbix/
  -> Zabbix Alias (from /etc/zabbix/apache.conf or similar)

Request: http://10.0.0.5/freqcalc/
  -> FreqCalc Alias (from conf-available/freqcalc-web.conf)

Request: http://10.0.0.5/
  -> Default site (000-default or your main vhost)
```

Subpath mode leaves `/` unchanged (welcome page or whatever you had before).

---

## Troubleshooting

**Zabbix broke after install**

You likely ran `ubuntu-apache-install.sh` (root mode) and disabled the wrong site. Restore Zabbix:

```bash
sudo a2ensite 000-default.conf   # if needed
sudo a2enconf zabbix             # or: ls /etc/apache2/conf-enabled/
sudo systemctl reload apache2
```

Then install FreqCalc with the **subpath** script instead.

**404 on `/freqcalc`**

```bash
ls /var/www/freqcalc-web/index.html
sudo apache2ctl -S
grep -r freqcalc /etc/apache2/
```

**Check both apps**

```bash
curl -I http://localhost/zabbix/
curl -I http://localhost/freqcalc/
```

---

## Summary

| Your situation | Use |
|----------------|-----|
| Zabbix at `/zabbix`, access by IP | **Subpath install** → `/freqcalc/` |
| You have two DNS names | **Virtual host install** |
| You want FreqCalc at `/` and Zabbix only at `/zabbix` | Root Apache install (careful) |

For your setup (Zabbix + Apache already running), use **`ubuntu-apache-subpath-install.sh`**.
