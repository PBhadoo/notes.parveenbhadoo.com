---
title: Rapidleech
order: 7
pinned: false
color: yellow
description: RAR fix, Apache and nginx installs, Oracle Cloud
---

### Rapidleech [RAR Fix](https://web.archive.org/web/20201011110252/https://github.com/Th3-822/rapidleech/issues/71)

````
cd /var/www/html
````

````
sudo rm -rf rar && sudo wget https://rarlab.com/rar/rarlinux-x64-5.6.0.tar.gz && sudo tar -xvf rarlinux-x64-5.6.0.tar.gz && sudo rm -f rarlinux-x64-5.6.0.tar.gz && sudo chmod -R 777 rar && sudo chmod -R 777 rar/*
````

### Rapidleech Install on Ubuntu

Apache
````
bash <(curl -s https://web.archive.org/web/20211029111932if_/https://notes.parveenbhadoo.com/rapidleech.sh)
````

nginx
````
bash <(curl -s https://web.archive.org/web/20220124085949if_/https://notes.parveenbhadoo.com/nginx-rapidleech.sh)
````

## Rapidleech Manual Install on Ubuntu Apache

````
sudo su
sudo apt-get install apache2
sudo apt-get update && sudo apt-get upgrade && sudo apt update && sudo apt upgrade
sudo add-apt-repository ppa:ondrej/php
sudo apt-get update && sudo apt-get upgrade && sudo apt update && sudo apt upgrade && sudo apt install unzip
sudo apt install php7.4
sudo apt install php7.4-common php7.4-mysql php7.4-xml php7.4-xmlrpc php7.4-curl php7.4-gd php7.4-imagick php7.4-cli php7.4-dev php7.4-imap php7.4-mbstring php7.4-opcache php7.4-soap php7.4-zip php7.4-intl -y
sudo service apache2 restart
php -r 'echo "\n\nYour PHP installation is working fine.\n\n\n";'
cd /var/www
sudo rm -r html
sudo git clone https://github.com/PBhadoo/RapidLeech html
cd /var/www/html
sudo chmod -R 777 rar && sudo chmod -R 777 rar/*
mkdir files
chmod 777 files
chmod 777 configs
chmod 777 configs/files.lst
chmod 777 /var/www/html/rar/rar
sudo snap install core; sudo snap refresh core
sudo snap install --classic certbot
sudo ln -s /snap/bin/certbot /usr/bin/certbot
sudo certbot --apache
sudo service apache2 restart
sudo reboot
````

## Rapidleech Manual Install on Ubuntu nginx [Web Server Source](https://tonyteaches.tech/oracle-always-free-website-tutorial/) [certbot](https://certbot.eff.org/instructions?ws=nginx&os=ubuntufocal) 

````
sudo su
sudo apt-get update && sudo apt-get upgrade && sudo apt update && sudo apt upgrade
sudo apt install nginx php-curl php-gd php-zip php-fpm
sudo add-apt-repository ppa:ondrej/php
sudo apt install php7.4
sudo apt install php7.4-common php7.4-mysql php7.4-xml php7.4-xmlrpc php7.4-curl php7.4-gd php7.4-imagick php7.4-cli php7.4-dev php7.4-imap php7.4-mbstring php7.4-opcache php7.4-soap php7.4-zip php7.4-intl -y
php -r 'echo "\n\nYour PHP installation is working fine.\n\n\n";'
sudo apt-get update && sudo apt-get upgrade && sudo apt update && sudo apt upgrade && sudo apt install unzip
sudo iptables -I INPUT 6 -m state --state NEW -p tcp --dport 80 -j ACCEPT
sudo iptables -I INPUT 6 -m state --state NEW -p tcp --dport 443 -j ACCEPT
sudo netfilter-persistent save
sudo rm /var/www/html/index.nginx-debian.html
cd /var/www
sudo rm -r html
sudo wget https://web.archive.org/web/20211024042550if_/https://workspace.parveenbhadoo.com/html.zip
sudo unzip html.zip
cd /var/www/html
sudo rm -rf rar && sudo wget https://rarlab.com/rar/rarlinux-x64-6.0.2.tar.gz && sudo tar -xvf rarlinux-x64-6.0.2.tar.gz && sudo rm -f rarlinux-x64-6.0.2.tar.gz && sudo chmod -R 777 rar && sudo chmod -R 777 rar/*
mkdir files
chmod 777 files
chmod 777 configs
chmod 777 configs/files.lst
sudo snap install core; sudo snap refresh core
sudo snap install --classic certbot
sudo ln -s /snap/bin/certbot /usr/bin/certbot
sudo certbot --nginx
sudo systemctl restart nginx
sudo nano /etc/nginx/sites-available/default
````

#### Use Below Commands for Oracle Cloud to Work

````
sudo iptables -I INPUT 6 -m state --state NEW -p tcp --dport 80 -j ACCEPT
sudo netfilter-persistent save
````
