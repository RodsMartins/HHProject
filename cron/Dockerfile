FROM alpine:3.20
RUN apk add --no-cache curl tzdata
ENV TZ=Europe/Zurich
COPY run.sh /run.sh
RUN chmod +x /run.sh
CMD ["/run.sh"]
