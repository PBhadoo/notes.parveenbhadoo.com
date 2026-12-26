---
title: Docker & Torrents
order: 12
pinned: false
color: blue
description: Docker commands, Portainer, Jackett, seeder
---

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

### Simple Torrent Deployment Seeder

````
sudo su
bash <(curl -s https://gitlab.com/ParveenBhadooOfficial/bhadoo-cloud/-/raw/main/aws-lightsail-install-advanced.sh)
docker run --name ct -d -p 80:3000 -v /path/to/my/downloads:/downloads -v /path/to/my/torrents:/torrents boypt/cloud-torrent
````

### [Portainer](https://docs.portainer.io/start/install/server/docker/linux) and Jackett Install

````
docker volume create portainer_data
docker run -d -p 8000:8000 -p 9443:9443 --name portainer --restart=always -v /var/run/docker.sock:/var/run/docker.sock -v portainer_data:/data portainer/portainer-ce:latest
````

* Open Ports in GCP
* use ip:9443 to open admin panel of Portainer
* Add this [Template](https://raw.githubusercontent.com/nashosted/self-hosted-template/master/template.json) in Local and then Settings
* Then install Jackett using App Templates.
