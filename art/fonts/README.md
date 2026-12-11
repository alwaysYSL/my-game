# Fonts

Cinzel (Medium, Bold) and EB Garamond (Medium, SemiBold, Bold), licensed under the SIL Open Font License 1.1
(see `static/OFL-*.txt`). Source: https://github.com/google/fonts (`ofl/cinzel`, `ofl/ebgaramond`).

The static files were cut from the Google Fonts variable fonts with fontTools:

    python -m fontTools.varLib.instancer "Cinzel[wght].ttf" wght=700 -o static/Cinzel-Bold.ttf
    python -m fontTools.varLib.instancer "Cinzel[wght].ttf" wght=500 -o static/Cinzel-Medium.ttf
    python -m fontTools.varLib.instancer "EBGaramond[wght].ttf" wght=500 -o static/EBGaramond-Medium.ttf
    python -m fontTools.varLib.instancer "EBGaramond[wght].ttf" wght=600 -o static/EBGaramond-SemiBold.ttf
    python -m fontTools.varLib.instancer "EBGaramond[wght].ttf" wght=700 -o static/EBGaramond-Bold.ttf
