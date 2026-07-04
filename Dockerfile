FROM alpine:latest
RUN apk add --no-cache python3-dev
RUN pip3 install --upgrade pip
WORKDIR /service
COPY ./timeslotService	/service
RUN pip3 install -r requirements.txt
EXPOSE 5000
WORKDIR /service/service
CMD python3 __init__.py
