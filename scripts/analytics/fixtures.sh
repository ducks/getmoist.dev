#!/bin/sh
set -eu
dir=artifacts/analytics
mkdir -p "$dir"
cd "$dir"
rev=4c8620a5da77fcbe4e630ec762e6284721598c8b
fetch() {
    if [ ! -f "$2" ] || ! echo "$1  $2" | sha256sum --status -c; then
        curl --retry 2 -fsSL "$3" -o "$2"
        echo "$1  $2" | sha256sum -c
    fi
}
base="https://raw.githubusercontent.com/ducks/generalpurpose.design/$rev/analytics"
fetch 4677b751da64e5ce726360df4412337f986d28e65ffdee1c5ab494ba6fff54d2 install.py "$base/install.py"
fetch 68e9ce5ad01a64fc73558b9f05c35ce0225dd399f6fc2dd4786a992ef6fed340 test_install.py "$base/test_install.py"
fetch 0f8c333a56af11810465151409db5e6619765f8a69c49c1feced5c6794e670bb gpd-analytics.js "$base/gpd-analytics.js"
fetch 9e4391f5c18cb24de433b6ef31d8b1f1c85ee41c6f0ad274b28664168063725a count.js https://raw.githubusercontent.com/arp242/goatcounter/v2.6.0/public/count.js
python3 -m unittest discover -s .
