for P in 8811:preview 8812:vampmusic.net; do curl -s -o /dev/null localhost:${P%%:*}/ || (cd /home/claude/${P##*:}; setsid nohup python3 -m RangeHTTPServer ${P%%:*} >/dev/null 2>&1 &); done; sleep 1
