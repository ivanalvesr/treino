#!/usr/bin/env bash
# Envia para a VPS os servicos (contas e IA). Nao envia .env, bancos nem chaves.
set -euo pipefail
cd "$(dirname "$0")/.."
S="ssh -i $HOME/.ssh/marcoubem_vps -o IdentitiesOnly=yes -o BatchMode=yes root@191.252.208.187"
tar -cz contas.js index.js regras.js exame.js mes.js package.json node_modules -C vps docker-compose.yml Caddyfile | $S 'set -e; cd /opt/treino
  rm -rf novo; mkdir -p novo dados/contas dados/ia codigo; tar -xz --no-same-owner -C novo; test -s novo/contas.js
  cp novo/docker-compose.yml docker-compose.yml; cat novo/Caddyfile > Caddyfile; rm novo/docker-compose.yml novo/Caddyfile
  chown -R 1000:1000 dados; chmod 700 dados/contas dados/ia; chmod -R a+rX novo
  rm -rf velho; mv codigo velho; mv novo codigo; rm -rf velho
  docker compose config -q; docker compose up -d; docker compose restart treino contas; docker compose ps --format "{{.Service}} {{.Status}}"'
