#!/bin/sh
echo "window._env_ = {" > /usr/share/nginx/html/config.js

env | while IFS='=' read -r name value; do
  echo "  \"$name\": \"$value\"," >> /usr/share/nginx/html/config.js
done

echo "};" >> /usr/share/nginx/html/config.js

nginx -g "daemon off;"
