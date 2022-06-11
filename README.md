# Parveen Bhadoo Notes

## Important Links

To Generate SRI Hash visit [https://www.srihash.org](https://www.srihash.org) or [https://report-uri.com/home/sri_hash](https://report-uri.com/home/sri_hash)

### Chrome wget CMD for Windows

`wget https://bit.ly/3sfFGfo`

### System Upgrade using Terminal on Linux Ubuntu

````
sudo apt-get update && sudo apt-get upgrade
sudo apt update && sudo apt upgrade
````

### Working with npm

Use Node.js command prompt as terminal

Create a package.json file with name and version where bhadoojs is Assets package name.

    {
    "name": "bhadoojs",
    "version": "1.0.0"
    }

Use Publish Command to Publish the Repo Publically

    npm publish --access=public

To delete a package use

    npm unpublish <package_name> -f --force

### Forward Emails from Domains using DNS and [ForwardMail.Net](https://forwardemail.net)

> <u>**IMPORTANT NOTE:**</u> Replace `niftylettuce@gmail.com` below with the email address you want to forward emails to:

**1.** Set the following DNS MX records on your domain name (having both is required):

| Name/Host/Alias    |  TTL | Record Type | Priority | Value/Answer/Destination |
| ------------------ | :--: | ----------- | -------- | ------------------------ |
| _@ or leave blank_ | 3600 | MX          | 10       | mx1.forwardemail.net     |
| _@ or leave blank_ | 3600 | MX          | 20       | mx2.forwardemail.net     |

> Note that there should be NO other MX records set on your domain name.  If there were already MX records that existed, please delete them completely.

**2.** Set (and customize) the following DNS TXT records on your domain name:

> If you are forwarding all emails from your domain, (`all@niftylettuce.com`, `hello@niftylettuce.com`, etc) to a specific address `niftylettuce@gmail.com`:

| Name/Host/Alias    |  TTL | Record Type | Value/Answer/Destination               |
| ------------------ | :--: | ----------- | -------------------------------------- |
| _@ or leave blank_ | 3600 | TXT         | `forward-email=niftylettuce@gmail.com` |

> If you just need to forward a single email address (e.g. `hello@niftylettuce.com` to `niftylettuce@gmail.com`; this will also forward `hello+test@niftylettuce.com` to `niftylettuce+test@gmail.com` automatically):

| Name/Host/Alias    |  TTL | Record Type | Value/Answer/Destination                     |
| ------------------ | :--: | ----------- | -------------------------------------------- |
| _@ or leave blank_ | 3600 | TXT         | `forward-email=hello:niftylettuce@gmail.com` |

> If you are forwarding multiple emails, then you'll want to separate them with a comma:

| Name/Host/Alias    |  TTL | Record Type | Value/Answer/Destination                                                    |
| ------------------ | :--: | ----------- | --------------------------------------------------------------------------- |
| _@ or leave blank_ | 3600 | TXT         | `forward-email=hello:niftylettuce@gmail.com,support:niftylettuce@gmail.com` |

> As of November 2, 2018 we now have added support for multi-line TXT records!  You can now have an infinite amount of forwarding emails setup – just make sure to not wrap over 255 characters in a single-line and start each line with `forward-email=`.  An example is provided below:

| Name/Host/Alias    |  TTL | Record Type | Value/Answer/Destination                                                    |
| ------------------ | :--: | ----------- | --------------------------------------------------------------------------- |
| _@ or leave blank_ | 3600 | TXT         | `forward-email=hello:niftylettuce@gmail.com,support:niftylettuce@gmail.com` |
| _@ or leave blank_ | 3600 | TXT         | `forward-email=help:niftylettuce@gmail.com,foo:niftylettuce@gmail.com`      |
| _@ or leave blank_ | 3600 | TXT         | `forward-email=orders:niftylettuce@gmail.com,baz:niftylettuce@gmail.com`    |
| _@ or leave blank_ | 3600 | TXT         | `forward-email=info:niftylettuce@gmail.com,beep:niftylettuce@gmail.com`     |
| _@ or leave blank_ | 3600 | TXT         | `forward-email=errors:niftylettuce@gmail.com,boop:niftylettuce@gmail.com`   |

**3.** Set (and customize) the following SPF record for SPF verification for your domain name (this will allow SPF verification to pass, note that you may need to enclose this value in quotes if you are using Amazon Route53):

> Note that if you are using a service such as GoDaddy, you will need to use a TXT record type instead of an SPF record for this step.
>
> If you're using a service like AWS Route 53, then edit your existing TXT record and add the following as a new line:

| Name/Host/Alias    |  TTL | Record Type | Value/Answer/Destination                        |
| ------------------ | :--: | ----------- | ----------------------------------------------- |
| _@ or leave blank_ | 3600 | SPF         | `v=spf1 a mx include:spf.forwardemail.net -all` |

> :warning: If you are using Google Apps, you'll need to append `include:_spf.google.com` to the value above – e.g. `v=spf1 a mx include:spf.forwardemail.net include:_spf.google.com -all`.
>
> If you already have a similar line with `v=spf1`, then you'll need to append `include:spf.forwardemail.net` right before any existing `include:host.com` records and before the `-all` in the same line (e.g. `v=spf1 a mx include:spf.forwardemail.net include:host.com -all`).
>
> Note that there is a difference between `-all` and `~all`.  The `-` indicates that the SPF check should FAIL if it does not match, and `~` indicates that the SPF check should SOFTFAIL.  We recommend to use the `-all` approach to prevent domain forgery.

**4.** Send a test email to confirm it works.  Note that it might take some time for your DNS records to propagate.

**5.** Add `no-reply@forwardemail.net` to your contacts.  In the event that someone is attempting to send you an email that has a strict DMARC record policy of `reject` or `quarantine`, we will rewrite the email's `From` header with a "friendly-from".  This means the `From` will look like `Sender's Name <no-reply@forwardemail.net>` and a `Reply-To` will be added with the original sender's `From` address.  In the event that there is already a `Reply-To` set, we will not overwrite it.

**6.** If you wish to "Send Mail As" from Gmail, then you will need to follow the steps under [Send Mail As Using Gmail](#send-mail-as-using-gmail) below.

---

_Optional Add-ons:_

* Add a DMARC record for your domain name by following the instructions at <https://dmarc.postmarkapp.com> (this will allow DMARC verification to pass)
* If the email lands in your spam folder (which it should not), you can whitelist it (e.g. here are instructions for Google <https://support.google.com/a/answer/60751?hl=en&ref_topic=1685627>)
* Add the ability to "Send Mail As" from Gmail by following [Send Mail As Using Gmail](#send-mail-as-using-gmail) below

For more Visit [ForwardMail.Net](https://forwardemail.net)

### WordPress on Lightsail

* Editing php.ini

`sudo nano /opt/bitnami/php/etc/php.ini`

* Find Password of WordPress

`sudo cat ./bitnami_credentials`

* Remove Banner from Site

`sudo /opt/bitnami/apps/wordpress/bnconfig --disable_banner 1`

* If you’re using Bitnami, execute the command below to restart all service:

`sudo /opt/bitnami/ctlscript.sh restart`

* [Link for SSL on Nginx WordPress](https://docs.bitnami.com/virtual-machine/how-to/generate-install-lets-encrypt-ssl/#alternative-approach)

* http to HTTPS Redirect after installing `Simple SSL` Plugin

`sudo nano /opt/bitnami/apps/wordpress/conf/htaccess.conf`

and add these lines

````
# BEGIN rlrssslReallySimpleSSL rsssl_version[3.2.9]
<IfModule mod_rewrite.c>
RewriteEngine on
RewriteCond %{HTTP:CF-Visitor} '"scheme":"http"'
RewriteRule ^(.*)$ https://%{HTTP_HOST}/$1 [R=301,L]
</IfModule>
# END rlrssslReallySimpleSSL
````

* Set wp-config.php Writable

`sudo chmod 664 /opt/bitnami/apps/wordpress/htdocs/wp-config.php`

`sudo /opt/bitnami/ctlscript.sh restart`

* Block Direct IP Access

Make Error Handling Page

`sudo mkdir /opt/bitnami/apps/wordpress/htdocs/ip`

`sudo nano /opt/bitnami/apps/wordpress/htdocs/ip/index.html`

Add the content you want to display

`sudo chmod -R 777 /opt/bitnami/apps/wordpress/htdocs/ip`

Edit this config file

`sudo nano /opt/bitnami/apps/wordpress/conf/httpd-vhosts.conf`

replace domain and ip with your own data

```
<VirtualHost *:80>
ServerName example.com
ServerAlias www.example.com
DocumentRoot "/opt/bitnami/apps/wordpress/htdocs"
Include "/opt/bitnami/apps/wordpress/conf/httpd-app.conf"
</VirtualHost>

<VirtualHost *:443>
ServerName example.com
ServerAlias www.example.com
DocumentRoot "/opt/bitnami/apps/wordpress/htdocs"
SSLEngine on
SSLCertificateFile "/opt/bitnami/apache2/conf/server.crt"
SSLCertificateKeyFile "/opt/bitnami/apache2/conf/server.key"
Include "/opt/bitnami/apps/wordpress/conf/httpd-app.conf"
</VirtualHost>

<VirtualHost *:80>
ServerName xxx.xxx.xxx.xxx
ServerAlias *
DocumentRoot "/opt/bitnami/apps/wordpress/htdocs/ip"
Include "/opt/bitnami/apps/wordpress/conf/httpd-app.conf"
</VirtualHost>

<VirtualHost *:443>
ServerName xxx.xxx.xxx.xxx
ServerAlias *
DocumentRoot "/opt/bitnami/apps/wordpress/htdocs/ip"
Include "/opt/bitnami/apps/wordpress/conf/httpd-app.conf"
</VirtualHost>
```

add above file in bitnami config

`sudo nano /opt/bitnami/apache2/conf/bitnami/bitnami-apps-vhosts.conf`

in here add this line

`Include "/opt/bitnami/apps/wordpress/conf/httpd-vhosts.conf"`

Add imagick Module for PHP

`sudo nano /opt/bitnami/php/etc/php.ini`

find Extentions and add this without `;`

`extension=imagick.so`

to apply these setting use

`sudo /opt/bitnami/ctlscript.sh restart`

### Google Group for Sharing Team Drive

* [Open](https://groups.google.com/forum/#!overview)
* Create Group
* Set below settings about who can do what [Image Here](https://cdn.jsdelivr.net/gh/ParveenBhadooOfficial/BhadooJS@master/images/group-settings.PNG)
* Click on Create.
* Then go to [My Groups](https://groups.google.com/forum/#!myforums)
* Open your Group
* Click on Manage Group
* Disallow Posting options
* On Left Panel Click on Group visibility
* Set to Anyone on the Web
* On Left Panel Click on Basic Permissions under Permissons Tab [Image Here](https://cdn.jsdelivr.net/gh/ParveenBhadooOfficial/BhadooJS@master/images/basicpermissions.PNG)
* Set it as you want to.
* Click on Set Welcome Message to Welcome Users to Group.

### Disable Deletion and Deactivation of WordPress Plugins

````
/**
 * Remove Delete/Disable Action for Plugins
 * https://wordpress.org/support/topic/disable-delete-option-for-plugins/
 * @param $actions
 * @param $plugin_file
 * @param $plugin_data
 * @param $context
 * @return mixed
 */
function bhadoo_disable_plugin_deletion( $actions, $plugin_file, $plugin_data, $context ) {

    // Remove delete link for plugins
    if ( array_key_exists( 'delete', $actions ) && in_array( $plugin_file, array(
        'akismet/akismet.php',
		'jetpack/jetpack.php',
        'all-in-one-wp-migration/all-in-one-wp-migration.php',
		'all-in-one-wp-migration-gdrive-extension/all-in-one-wp-migration-gdrive-extension.php',
		'wp-mail-smtp-pro/wp_mail_smtp.php',
		'really-simple-ssl/rlrsssl-really-simple-ssl.php'
    ) ) )
        unset( $actions['delete'] );

    return $actions;
}
add_filter( 'plugin_action_links', 'bhadoo_disable_plugin_deletion', 10, 4 );

function bhadoo_disable_plugin_deactivation( $actions, $plugin_file, $plugin_data, $context ) {

    // Remove delete link for plugins
    if ( array_key_exists( 'deactivate', $actions ) && in_array( $plugin_file, array(
        'akismet/akismet.php',
		'jetpack/jetpack.php',
        'all-in-one-wp-migration/all-in-one-wp-migration.php',
		'all-in-one-wp-migration-gdrive-extension/all-in-one-wp-migration-gdrive-extension.php',
		'wp-mail-smtp-pro/wp_mail_smtp.php',
		'really-simple-ssl/rlrsssl-really-simple-ssl.php'
    ) ) )
        unset( $actions['deactivate'] );

    return $actions;
}
add_filter( 'plugin_action_links', 'bhadoo_disable_plugin_deactivation', 10, 4 );
````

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

### LAMP on Ubuntu - [Source](https://web.archive.org/web/20180323030918/https://howtoubuntu.org/how-to-install-lamp-on-ubuntu) [PHP](https://web.archive.org/web/20200923164429/https://www.cloudbooklet.com/upgrade-php-version-to-php-7-4-on-ubuntu/)

````
sudo apt-get install apache2
sudo apt-get install mysql-server
sudo add-apt-repository ppa:ondrej/php
sudo apt-get update && sudo apt-get upgrade && sudo apt update && sudo apt upgrade
sudo apt install php7.4
sudo apt install php7.4-common php7.4-mysql php7.4-xml php7.4-xmlrpc php7.4-curl php7.4-gd php7.4-imagick php7.4-cli php7.4-dev php7.4-imap php7.4-mbstring php7.4-opcache php7.4-soap php7.4-zip php7.4-intl -y
sudo service apache2 restart
php -r 'echo "\n\nYour PHP installation is working fine.\n\n\n";'
cd /var/www/html
````

### WordPress on Ubuntu nginx

[Saved Archive](https://web.archive.org/web/20220510140614/https://www.prowebtips.com/install-wordpress-with-nginx-ubuntu-20-04/)

### Personal CMDs for Aria Bot

```
sudo apt-get update && sudo apt-get upgrade && sudo apt update && sudo apt upgrade && sudo apt install unzip
bash <(curl -s https://raw.githubusercontent.com/jscdn/scripts/master/aria-telegram-mirror-bot-ready-server.sh)
sudo nano src/.constants.js
bash <(curl -s https://raw.githubusercontent.com/jscdn/scripts/master/aria-telegram-mirror-bot-start-bot.sh)
/mirror https://github.com/ParveenBhadooOfficial/aria-telegram-mirror-bot/blob/master/README.md
```

### generate_string_session.py

```
wget https://raw.githubusercontent.com/ParveenBhadooOfficial/BhadooJS/master/generate_string_session.py
sudo apt-get update && sudo apt-get upgrade && sudo apt update && sudo apt upgrade
sudo apt install python3-pip
sudo pip3 install -U telethon
python3 generate_string_session.py
```

### Generate SAs for Google Drive

* Enable API [1](https://console.cloud.google.com/apis/library/drive.googleapis.com) and [2](https://console.cloud.google.com/apis/library/iam.googleapis.com) and [3](https://console.cloud.google.com/apis/api/iamcredentials.googleapis.com)
* Get Make credentials.json for Desktop App

```
sudo su
wget https://cdn.jsdelivr.net/gh/1337-to/cdn@9.0/gen_sa_accounts.py
````
````
apt install python3-pip
pip3 install google-api-python-client google-auth-httplib2 google-auth-oauthlib
````

````
python gen_sa_accounts.py --quick-setup 1 --new-only -p 1
````

````
python gen_sa_accounts.py --quick-setup 1 --new-only -p 1 && python gen_sa_accounts.py --quick-setup 1 --new-only -p 2 && python gen_sa_accounts.py --quick-setup 1 --new-only -p 3 && python gen_sa_accounts.py --quick-setup 1 --new-only -p 4 && python gen_sa_accounts.py --quick-setup 1 --new-only -p 5 && python gen_sa_accounts.py --quick-setup 1 --new-only -p 6 && python gen_sa_accounts.py --quick-setup 1 --new-only -p 7 && python gen_sa_accounts.py --quick-setup 1 --new-only -p 8 && python gen_sa_accounts.py --quick-setup 1 --new-only -p 9 && python gen_sa_accounts.py --quick-setup 1 --new-only -p 10 && python gen_sa_accounts.py --quick-setup 1 --new-only -p 11 && python gen_sa_accounts.py --quick-setup 1 --new-only -p 12 && python gen_sa_accounts.py --quick-setup 1 --new-only -p 13 && python gen_sa_accounts.py --quick-setup 1 --new-only -p 14 && python gen_sa_accounts.py --quick-setup 1 --new-only -p 15 && python gen_sa_accounts.py --quick-setup 1 --new-only -p 16 && python gen_sa_accounts.py --quick-setup 1 --new-only -p 17 && python gen_sa_accounts.py --quick-setup 1 --new-only -p 18 && python gen_sa_accounts.py --quick-setup 1 --new-only -p 19 && python gen_sa_accounts.py --quick-setup 1 --new-only -p 20 && python gen_sa_accounts.py --quick-setup 1 --new-only -p 21 && python gen_sa_accounts.py --quick-setup 1 --new-only -p 22 && python gen_sa_accounts.py --quick-setup 1 --new-only -p 23 && python gen_sa_accounts.py --quick-setup 1 --new-only -p 24 && python gen_sa_accounts.py --quick-setup 1 --new-only -p 25 && python gen_sa_accounts.py --quick-setup 1 --new-only -p 26 && python gen_sa_accounts.py --quick-setup 1 --new-only -p 27 && python gen_sa_accounts.py --quick-setup 1 --new-only -p 28 && python gen_sa_accounts.py --quick-setup 1 --new-only -p 29 && python gen_sa_accounts.py --quick-setup 1 --new-only -p 30 && python gen_sa_accounts.py --quick-setup 1 --new-only -p 31 && python gen_sa_accounts.py --quick-setup 1 --new-only -p 32 && python gen_sa_accounts.py --quick-setup 1 --new-only -p 33 && python gen_sa_accounts.py --quick-setup 1 --new-only -p 34 && python gen_sa_accounts.py --quick-setup 1 --new-only -p 35 && python gen_sa_accounts.py --quick-setup 1 --new-only -p 36 && python gen_sa_accounts.py --quick-setup 1 --new-only -p 37 && python gen_sa_accounts.py --quick-setup 1 --new-only -p 38 && python gen_sa_accounts.py --quick-setup 1 --new-only -p 39 && python gen_sa_accounts.py --quick-setup 1 --new-only -p 40 && python gen_sa_accounts.py --quick-setup 1 --new-only -p 41 && python gen_sa_accounts.py --quick-setup 1 --new-only -p 42 && python gen_sa_accounts.py --quick-setup 1 --new-only -p 43 && python gen_sa_accounts.py --quick-setup 1 --new-only -p 44 && python gen_sa_accounts.py --quick-setup 1 --new-only -p 45 && python gen_sa_accounts.py --quick-setup 1 --new-only -p 46 && python gen_sa_accounts.py --quick-setup 1 --new-only -p 47 && python gen_sa_accounts.py --quick-setup 1 --new-only -p 48 && python gen_sa_accounts.py --quick-setup 1 --new-only -p 49 && python gen_sa_accounts.py --quick-setup 1 --new-only -p 50
````

````
python gen_sa_accounts.py --quick-setup 1 --new-only && python gen_sa_accounts.py --quick-setup 1 --new-only && python gen_sa_accounts.py --quick-setup 1 --new-only && python gen_sa_accounts.py --quick-setup 1 --new-only && python gen_sa_accounts.py --quick-setup 1 --new-only && python gen_sa_accounts.py --quick-setup 1 --new-only && python gen_sa_accounts.py --quick-setup 1 --new-only && python gen_sa_accounts.py --quick-setup 1 --new-only && python gen_sa_accounts.py --quick-setup 1 --new-only && python gen_sa_accounts.py --quick-setup 1 --new-only && python gen_sa_accounts.py --quick-setup 1 --new-only && python gen_sa_accounts.py --quick-setup 1 --new-only && python gen_sa_accounts.py --quick-setup 1 --new-only && python gen_sa_accounts.py --quick-setup 1 --new-only && python gen_sa_accounts.py --quick-setup 1 --new-only && python gen_sa_accounts.py --quick-setup 1 --new-only && python gen_sa_accounts.py --quick-setup 1 --new-only && python gen_sa_accounts.py --quick-setup 1 --new-only && python gen_sa_accounts.py --quick-setup 1 --new-only && python gen_sa_accounts.py --quick-setup 1 --new-only && python gen_sa_accounts.py --quick-setup 1 --new-only && python gen_sa_accounts.py --quick-setup 1 --new-only && python gen_sa_accounts.py --quick-setup 1 --new-only && python gen_sa_accounts.py --quick-setup 1 --new-only && python gen_sa_accounts.py --quick-setup 1 --new-only && python gen_sa_accounts.py --quick-setup 1 --new-only && python gen_sa_accounts.py --quick-setup 1 --new-only && python gen_sa_accounts.py --quick-setup 1 --new-only && python gen_sa_accounts.py --quick-setup 1 --new-only && python gen_sa_accounts.py --quick-setup 1 --new-only && python gen_sa_accounts.py --quick-setup 1 --new-only && python gen_sa_accounts.py --quick-setup 1 --new-only && python gen_sa_accounts.py --quick-setup 1 --new-only && python gen_sa_accounts.py --quick-setup 1 --new-only && python gen_sa_accounts.py --quick-setup 1 --new-only && python gen_sa_accounts.py --quick-setup 1 --new-only && python gen_sa_accounts.py --quick-setup 1 --new-only && python gen_sa_accounts.py --quick-setup 1 --new-only && python gen_sa_accounts.py --quick-setup 1 --new-only && python gen_sa_accounts.py --quick-setup 1 --new-only && python gen_sa_accounts.py --quick-setup 1 --new-only && python gen_sa_accounts.py --quick-setup 1 --new-only && python gen_sa_accounts.py --quick-setup 1 --new-only && python gen_sa_accounts.py --quick-setup 1 --new-only && python gen_sa_accounts.py --quick-setup 1 --new-only && python gen_sa_accounts.py --quick-setup 1 --new-only && python gen_sa_accounts.py --quick-setup 1 --new-only && python gen_sa_accounts.py --quick-setup 1 --new-only && python gen_sa_accounts.py --quick-setup 1 --new-only && python gen_sa_accounts.py --quick-setup 1 --new-only
````

Download Old Keys
````
python3 gen_sa_accounts.py --download-keys project_id
````
All Commands
````
arguments are inside the gen_sa_accounts.py file
````

Line 148, change Index as per needs for file name sequence.

For Windows using PowerShell - Get Emails from 0-99 Projects, saved in emails.txt File

````
$emails = Get-ChildItem .\**.json |Get-Content -Raw |ConvertFrom-Json |Select -ExpandProperty client_email >>emails.txt
````

````
$emails = Get-ChildItem D:\GitLab_Projects\bill\50\**.json |Get-Content -Raw |ConvertFrom-Json |Select -ExpandProperty client_email >>D:\GitLab_Projects\bill\50\emails.txt
````

Get all SAs in Serial Mode

````
pip3 install gdnan
python3
from gdnan import GoogleDrive
a = GoogleDrive("accounts")
CTRL - C 
Done
````

### Change HH Workers URL impact

* https://github.com/BhadooCloud/1337x-proxy/blob/main/_redirects
* https://github.com/ParveenBhadooOfficial/index.hashhackers.com/blob/main/_redirects

### Wildcard DNS Service

* https://github.com/basecamp/xip-pdns

### XMR Miner Ubuntu

````
sudo apt-get install git build-essential cmake automake libtool autoconf
git clone https://github.com/xmrig/xmrig.git
mkdir xmrig/build && cd xmrig/scripts
./build_deps.sh && cd ../build
cmake .. -DXMRIG_DEPS=scripts/deps
make -j$(nproc)
cd xmrig/build && sudo nano config.json
````

````
{
    "autosave": true,
    "cpu": true,
    "opencl": false,
    "cuda": false,
    "pools": [
        {
            "url": "us-west.minexmr.com:443",
            "user": "86jC4u19gRmKXpnykAnRvR6S9RSNVYgZR68Hxp314cukCmENzKQB1GNcDtZXEoFDuCZ9STL78oQpvHGvLpXg34z7Voctp2C",
            "rig-id": "xmr14",
            "keepalive": true,
            "tls": true
        }
    ]
}
````

````
tmux
./xmrig
````

### Docker CMDs

* You can also Delete the Container using below if needed.

````
sudo docker stop $(docker ps -a -q)
sudo docker rm $(docker ps -a -q)
````

* You can also remove pulled image to pull latest image again.

````
sudo docker images -a
  
sudo docker rmi Image Image2
````

###  [MirrorX](https://github.com/iamLiquidX/MirrorX/wiki/How-To-Deploy) CMDs for AWSPythonBot

````
sudo su
sudo apt-get update && sudo apt-get upgrade && sudo apt update && sudo apt upgrade && sudo apt install unzip
git clone https://github.com/iamLiquidX/MirrorX bot
cd bot
wget https://code.xxxxxxxxxxxxx.com/xxxxxxxx.zip
unzip app.zip
curl -sSL https://get.docker.com | sudo sh
sudo usermod -aG docker bhadoo
sudo apt install python3 python3-pip
sudo apt-get -y install python3-pip
sudo pip3 install docker-compose
sudo docker-compose up -d
sudo docker-compose up
````

### Cloudflare Workers Function to Get Date Time, Path and Edit the Telegram Message in Channel

````
    const LOG_URL = "https://api.telegram.org/botXXXXXXXXXXXXXXXXXXXXXXXXXXXX/editMessageText?chat_id=-100XXXXXXXXXX&message_id=XX&text=Last Visited URL (No users are tracked)"

    function postLog() {
      let stampDate = Date.now();
      let localDate = new Date (stampDate);
      return fetch(LOG_URL+"\n\nTime: "+localDate+"\nPath: "+path, {
         method: "GET",
         //body: data,
        })
    }
    postLog()
````
