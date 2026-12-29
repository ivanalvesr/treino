#!/usr/bin/env bash
# Gera as imagens de um ou mais exercicios em ../../ex3d. Uso: BLENDER=/caminho/blender.exe bash gerar.sh rosca-direta ...
# Leva uns minutos por exercicio. Precisa do Blender 4.5, do Python com Pillow e do baixar.sh ja rodado.
set -euo pipefail
cd "$(dirname "$0")"
for x in "$@"; do
  for k in 0 1 2; do "${BLENDER:-blender}" -b --factory-startup -P ex3d.py -- "$x" quadros 520 32 $k,3 > /dev/null & done; wait
done
python folhas.py ../../ex3d "$@"
