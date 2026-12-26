---
title: Ubuntu / Linux
order: 3
pinned: false
color: orange
description: System upgrade, SSH password login, systemd services
---

### System Upgrade using Terminal on Linux Ubuntu

````
sudo apt-get update && sudo apt-get upgrade
sudo apt update && sudo apt upgrade
````

### Ubuntu SSH key to Password Switching

* sudo nano /etc/ssh/sshd_config
* `Change PasswordAuthentication no to yes`
* sudo passwd ubuntu
* sudo service ssh restart

### Oracle Service Handle Running persistently (systemd)

Because it needs to survive reboots and SSH disconnects, run it as a
`systemd` service rather than in `tmux`/`nohup`:

```ini
# /etc/systemd/system/tga-script2.service
[Unit]
Description=TGA script2.py bot
After=network-online.target
Wants=network-online.target

[Service]
Type=simple
User=root
WorkingDirectory=/home/ubuntu/tga
ExecStart=/usr/bin/python3 script2.py
Restart=always
RestartSec=10

[Install]
WantedBy=multi-user.target
```

```bash
sudo systemctl daemon-reload
sudo systemctl enable --now tga-script2
sudo journalctl -u tga-script2 -f
```

If `tgid1oo1bot` and `telegram-bot-for-amzn` are also set up as
`tga-tgid1oo1bot` and `tga-amzn-bot` systemd services alongside this one,
tail each one separately (e.g. one per tmux pane or terminal tab):

```bash
sudo journalctl -u tga-script2 -f
sudo journalctl -u tga-tgid1oo1bot -f
sudo journalctl -u tga-amzn-bot -f
```

Or interleaved by timestamp in a single stream:

```bash
sudo journalctl -u tga-script2 -u tga-tgid1oo1bot -u tga-amzn-bot -f
```

Add `-n 100` before `-f` to include the last 100 lines of backlog, or
`--no-hostname` to shorten each line.

### Restarting a service

To pick up a code/config change or just bounce a stuck process, use
`systemctl restart` (stops then starts — no need to `stop` first):

```bash
sudo systemctl restart tga-script2
sudo systemctl restart tga-tgid1oo1bot
sudo systemctl restart tga-amzn-bot
```

Restart all three at once:

```bash
sudo systemctl restart tga-script2 tga-tgid1oo1bot tga-amzn-bot
```

Check it came back up cleanly:

```bash
sudo systemctl status tga-script2
```

`Restart=always` in each unit file already means a crash auto-restarts the
service on its own — manual `restart` is only needed when you *want* to
force a fresh process (e.g. after editing `config.json`).

**Important:** systemd units have no TTY, so `bhadoo_account.session` must
already exist from a manual interactive run *before* switching to systemd —
otherwise the login prompt will hang forever with no way to answer it.
