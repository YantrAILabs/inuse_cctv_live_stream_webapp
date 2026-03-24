#!/bin/bash

# Setup script for GCP E2 VM (Ubuntu)
# External IP: 34.173.119.48

# Update system
sudo apt update && sudo apt upgrade -y

# Download MediaMTX (v1.6.0 latest at time of writing)
VERSION="v1.6.0"
FILENAME="mediamtx_${VERSION}_linux_amd64.tar.gz"
URL="https://github.com/bluenviron/mediamtx/releases/download/${VERSION}/${FILENAME}"

echo "Downloading MediaMTX ${VERSION}..."
curl -L -o $FILENAME $URL

# Extract
echo "Extracting..."
tar -xzf $FILENAME

# Clean up
rm $FILENAME

# Copy configuration (assuming mediamtx.yml is uploaded to the same dir)
# If not, it will use default config which we will override later.

echo "Setup complete. To run MediaMTX:"
echo "./mediamtx mediamtx.yml"

# Instructions for Firewall
echo "--------------------------------------------------"
echo "REMINDER: Open the following ports in GCP Firewall:"
echo "1935 (TCP) - RTMP Incoming"
echo "8889 (TCP) - WebRTC Control"
echo "8189 (UDP) - WebRTC Media"
echo "8888 (TCP) - HLS Feed"
echo "9997 (TCP) - API for Stream Discovery"
echo "--------------------------------------------------"
