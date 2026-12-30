#!/bin/sh
curl -N "$ORBISTATS_BASE_URL/api/customer/provider-data/stream" \
  -H "X-Customer-Key: $ORBISTATS_KEY" -H "Accept: text/event-stream"
