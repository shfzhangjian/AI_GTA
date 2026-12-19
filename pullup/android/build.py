import os,subprocess,zipfile,secrets
from pathlib import Path
root=Path(__file__).resolve().parents[1]
os.chdir(root)
sdk=Path(os.environ['ANDROID_SDK_ROOT'])
jdk=Path(os.environ['PULLUP_JDK'])
tools=sdk/'build-tools/35.0.1'
jar=sdk/'platforms/android-35/android.jar'
java=jdk/'bin/java.exe'
a=Path('qa/apk')
for d in ['classes','dex']:(a/d).mkdir(exist_ok=True,parents=True)
def run(*args):subprocess.run(list(map(str,args)),check=True)
run(tools/'aapt2.exe','compile','--dir','android/res','-o',a/'res.zip')
run(tools/'aapt2.exe','link','-o',a/'base.apk','--manifest','android/AndroidManifest.xml','-I',jar,a/'res.zip')
run(jdk/'bin/javac.exe','-encoding','UTF-8','-source','8','-target','8','-classpath',jar,'-d',a/'classes','android/Main.java')
run(java,'-cp',tools/'lib/d8.jar','com.android.tools.r8.D8','--lib',jar,'--min-api',26,'--output',a/'dex',*list((a/'classes').rglob('*.class')))
with zipfile.ZipFile(a/'base.apk','a',zipfile.ZIP_DEFLATED) as z:
 z.write(a/'dex/classes.dex','classes.dex')
 for f in [Path('index.html'),*Path('ar').rglob('*')]:
  if f.is_file():z.write(f,'assets/'+f.as_posix())
run(tools/'zipalign.exe','-f','4',a/'base.apk',a/'aligned.apk')
ks=a/'local.p12'
if not ks.exists():
 (a/'pass').write_text(secrets.token_hex(24))
 os.environ['PULLPASS']=(a/'pass').read_text()
 run(jdk/'bin/keytool.exe','-genkeypair','-noprompt','-keystore',ks,'-alias','pullup','-storepass:env','PULLPASS','-keyalg','RSA','-keysize','2048','-validity','9000','-dname','CN=PullUp Local Build')
os.environ['PULLPASS']=(a/'pass').read_text()
sign=[java,'-jar',tools/'lib/apksigner.jar']
run(*sign,'sign','--ks',ks,'--ks-pass','env:PULLPASS','--out','PullUp.apk',a/'aligned.apk')
run(*sign,'verify','--verbose','PullUp.apk')
