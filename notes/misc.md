---
title: Misc
order: 13
pinned: false
color: pink
description: ffmpeg conversion and XMR miner
---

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

### ffmpeg convert .ts to .mp4 fast on Windows Batch Command

* move 3 files from bin folder of ffmpeg to the folder your files are
* open cmd and go to that folder
* `for %i in (*.ts) do ffmpeg -i "%i" -map 0 -c copy "%~ni.mp4"`
* Done. Enjoy
* for ref. original command is `ffmpeg -i input.ts -map 0 -c copy output.mp4`
* to delete file after convert use `for %i in (*.ts) do ffmpeg -i "%i" -map 0 -y -c copy "%~ni.mp4" && del /f "%i"`
* to do all sub folders at once use `for /r %i in (*.ts) do ffmpeg -i "%i" -map 0 -y -c copy "%~dpni.mp4" && del /f "%i"`
* for those which failed, use Encoding (uses CPU or GPU) `for /r %i in (*.ts) do ffmpeg -i "%i" -y -c:v libx264 "%~dpni.mp4" && del /f "%i"`
