#!/usr/bin/env bash
# Baixa para ./modelo o corpo do MakeHuman (CC0, uso livre): malha, esqueleto, pesos e formas musculares.
set -euo pipefail
cd "$(dirname "$0")"; mkdir -p modelo; cd modelo
B=https://raw.githubusercontent.com/makehumancommunity/makehuman/master/makehuman/data
T=targets/macrodetails
L="3dobjs/base.obj rigs/default.mhskel rigs/default_weights.mhw $T/caucasian-male-young.target $T/universal-male-young-maxmuscle-averageweight.target
$T/proportions/male-young-maxmuscle-averageweight-idealproportions.target targets/torso/torso-vshape-incr.target targets/torso/torso-muscle-pectoral-incr.target
targets/torso/torso-muscle-dorsi-incr.target targets/stomach/stomach-tone-incr.target"
for s in l r; do for m in upperarm-shoulder upperarm lowerarm upperleg lowerleg; do L="$L targets/armslegs/$s-$m-muscle-incr.target"; done; done
for f in $L; do curl -sfL -O "$B/$f"; done
ls | wc -l
