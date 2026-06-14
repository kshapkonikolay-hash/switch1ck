FROM nginx:stable-alpine
COPY . /usr/share/nginx/html:ro
EXPOSE 80
CMD ["/bin/sh", "-c", "nginx -g 'daemon off;'"]
