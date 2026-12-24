# EXPLICIT TIMEBASE: jpeg pipes default to 25fps even in a 30fps concat EDL.
import sys, os
sys.path.insert(0,os.path.join(os.environ.get('FFMPEG_SKILL_DIR',os.path.expanduser('~/.codex/skills/ffmpeg-skill')),'scripts'))
import sequence
wrap=sequence._concat_list_line
sequence._concat_list_line=lambda filename:wrap(filename)+'\noption framerate 30'
sys.exit(sequence.main())
