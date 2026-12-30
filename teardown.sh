#!/bin/bash

################################################################
# A script to tear down Docker resources once finished with them
################################################################

cd "$(dirname "${BASH_SOURCE[0]}")"

if [ "$(docker compose ls | grep tokenhandler)" != '' ]; then
  ./dockertokenhandler/teardown.sh
fi
