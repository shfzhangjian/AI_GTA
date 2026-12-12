# SUNLINE / Hero

The game and game build both work with the supplied assets/people.bin.
To regenerate the optional surface data, run the following from this directory in Python 3.11+ with NumPy and Pillow available.

    python fetch.py
    python make.py

The first step downloads the public CC0 sources listed in assets/people-credits.txt to cache/ and checks their SHA-256 hashes. The second step morphs the mesh, extracts the head and hands, fits the hair and samples color attributes into the binary surface data. Runtime skeletons, clothes, accessories, the jacket graphic, leg IK and crowd geometry live in src/people.js. Run node test.mjs with Chrome installed for a standalone studio preview.
