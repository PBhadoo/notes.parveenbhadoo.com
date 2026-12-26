---
title: Cloudflare
order: 11
pinned: false
color: orange
description: Workers function, Workers URL change, wildcard DNS
---

### Change HH Workers URL impact

* https://github.com/BhadooCloud/1337x-proxy/blob/main/_redirects
* https://github.com/ParveenBhadooOfficial/index.hashhackers.com/blob/main/_redirects

### Wildcard DNS Service

* https://github.com/basecamp/xip-pdns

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
