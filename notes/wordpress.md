---
title: WordPress
order: 6
pinned: false
color: green
description: Lightsail, nginx and plugin protection
---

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

### WordPress on Ubuntu nginx

[Saved Archive](https://web.archive.org/web/20220510140614/https://www.prowebtips.com/install-wordpress-with-nginx-ubuntu-20-04/)
