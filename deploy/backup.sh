#!/bin/bash
set -euo pipefail
umask 077
: "${RESTIC_REPOSITORY:?}" "${RESTIC_PASSWORD_FILE:?}"
restic backup --tag ctstage /srv/ctstage/releases /etc/ctstage /etc/ctstage.env /etc/nginx/conf.d/ctstage.conf /etc/systemd/system/ctstage.service /usr/local/bin/ctstage-release
restic check
