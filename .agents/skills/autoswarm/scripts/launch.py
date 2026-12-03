import os, sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent / 'runtime'))
os.environ.setdefault('AUTOSWARM_HOME', 'C:\\Users\\gelva\\AppData\\Local\\autoswarm')
from autoswarm.cli import main
main()
