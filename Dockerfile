FROM alpine:3.18
RUN apk update && apk add --no-cache build-base cmake linux-headers

WORKDIR /app
COPY . .

# Build the C++ server
RUN mkdir -p build && cd build && rm -rf * && cmake .. && make

EXPOSE 8080
CMD ["./build/fairqueue"]
