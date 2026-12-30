#!/usr/bin/env bash
# Envia para a VPS o app do ultimo commit (mudanca sem commit nao vai junto).
set -euo pipefail
cd "$(dirname "$0")/../.."
S="ssh -i $HOME/.ssh/marcoubem_vps -o IdentitiesOnly=yes -o BatchMode=yes root@191.252.208.187"
ARQS=$(git ls-tree --name-only HEAD | grep -E '^(index\.html|sw\.js|manifest\.webmanifest|(icon|favicon)-.*\.png|fundo-(dia|noite)\.webp|ex3d)$')
git archive HEAD $ARQS | $S 'set -e; cd /opt/treino; rm -rf nova; mkdir -p nova site; tar -x -C nova; chmod -R a+rX nova; test -s nova/index.html; mkdir -p site/ex3d; if [ -d nova/ex3d ]; then mv -f nova/ex3d/* site/ex3d/; rmdir nova/ex3d; fi; mv -f nova/* site/; rmdir nova'
local=$(git show HEAD:index.html | tr -d '\r' | sha1sum)
no_ar=$(curl -fsS "https://treino.vexlura.com.br/?v=$RANDOM" | tr -d '\r' | sha1sum)
[ "$local" = "$no_ar" ] && echo "PUBLICADO $(git rev-parse --short HEAD)" || { echo "ATENCAO: o endereco nao mostra esta versao"; exit 1; }
