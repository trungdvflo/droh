

mkdir -p /usr/share/nginx/
cp config/config_docker.prod.json config/config.json
pm2 start --name "droh_project" npm -- run production
pm2 log droh_project
~                       