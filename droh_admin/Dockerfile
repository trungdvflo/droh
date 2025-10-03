FROM node:10-slim
WORKDIR /usr/src/app
RUN apt update && apt install -y vim net-tools build-essential python
ADD package.json .
RUN npm install;npm install pm2 -g;
ADD . .
EXPOSE 3004
CMD ["sh" ,"run.sh"]