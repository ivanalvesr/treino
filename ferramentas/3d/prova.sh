#!/usr/bin/env bash
# Prova rapida: inicio e fim de varios exercicios em uma folha. Uso: BLENDER=... bash prova.sh nome ex1 ex2 ... (saida em out/)
cd "$(dirname "$0")"; mkdir -p out; o=$1; shift
printf '%s\n' "$@" | xargs -P4 -I{} sh -c '"${BLENDER:-blender}" -b --factory-startup -P ex3d.py -- {} ${T:-0,1} 520 12 > out/{}.log 2>&1; grep -A9 Traceback out/{}.log | tail -4'
python - "$o" "${T:-0,1}" "$@" <<'PY'
import sys,os
from PIL import Image
o,T,*L=sys.argv[1:]; F=[f'out/{n}_{round(float(t)*100):03d}.png' for n in L for t in T.split(',')]
W=4; S=Image.new('RGB',(W*480,480*((len(F)+W-1)//W)),'white')
for k,f in enumerate(F):
    if os.path.exists(f): m=Image.open(f).resize((480,480)); S.paste(m,(k%W*480,k//W*480),m)
S.save(f'out/{o}.png')
PY
