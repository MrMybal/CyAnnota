from pathlib import Path
import runpy
# Retained entry point; current acceptance uses GitHub mode and requires no signing key.
runpy.run_path(str(Path(__file__).with_name('test-cyinstaller-release.py')),run_name='__main__')
