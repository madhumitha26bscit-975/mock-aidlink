$ErrorActionPreference = "Stop"

$sdk = "$env:LOCALAPPDATA\Android\Sdk"
$buildTools = "$sdk\build-tools\34.0.0"
$androidJar = "$sdk\platforms\android-34\android.jar"

$aapt2 = "$buildTools\aapt2.exe"
$d8 = "$buildTools\d8.bat"
$zipalign = "$buildTools\zipalign.exe"
$apksigner = "$buildTools\apksigner.bat"

$root = (Resolve-Path "android-app").Path
$buildDir = "$root\build"
$genDir = "$buildDir\gen"
$objDir = "$buildDir\obj"
$dexDir = "$buildDir\dex"
$apkDir = "$buildDir\apk"

if (Test-Path $buildDir) { Remove-Item -Recurse -Force $buildDir }
New-Item -ItemType Directory -Force -Path $genDir, $objDir, $dexDir, $apkDir | Out-Null

Write-Host "[1/6] Compiling resources with aapt2..."
& $aapt2 compile --dir "$root\res" -o "$buildDir\resources.zip"
if ($LASTEXITCODE -ne 0) { throw "aapt2 compile failed" }

Write-Host "[2/6] Linking resources & assets with aapt2..."
& $aapt2 link `
  -I $androidJar `
  --manifest "$root\AndroidManifest.xml" `
  --java $genDir `
  -A "$root\assets" `
  -o "$apkDir\unsigned.apk" `
  "$buildDir\resources.zip" `
  --auto-add-overlay
if ($LASTEXITCODE -ne 0) { throw "aapt2 link failed" }

Write-Host "[3/6] Compiling Java sources..."
$javaFiles = @(
  "$genDir\com\aidlink\app\R.java",
  "$root\src\com\aidlink\app\MainActivity.java"
)
javac -source 11 -target 11 -cp $androidJar -d $objDir $javaFiles
if ($LASTEXITCODE -ne 0) { throw "javac failed" }

Write-Host "[4/6] Converting bytecode to DEX with d8..."
$classFiles = Get-ChildItem -Recurse -Path $objDir -Filter "*.class" | ForEach-Object { $_.FullName }
& $d8 --lib $androidJar --output $dexDir $classFiles
if ($LASTEXITCODE -ne 0) { throw "d8 failed" }

$jdkBin = "C:\Program Files\Java\jdk-18.0.1.1\bin"
$jarExe = "$jdkBin\jar.exe"
$keytoolExe = "$jdkBin\keytool.exe"

Write-Host "[5/6] Normalizing asset paths, packaging classes.dex, and aligning APK..."
Add-Type -AssemblyName System.IO.Compression
Add-Type -AssemblyName System.IO.Compression.FileSystem
$srcZip = [System.IO.Compression.ZipFile]::OpenRead("$apkDir\unsigned.apk")
$fixedApk = "$apkDir\unsigned_fixed.apk"
if (Test-Path $fixedApk) { Remove-Item -Force $fixedApk }
$dstZip = [System.IO.Compression.ZipFile]::Open($fixedApk, [System.IO.Compression.ZipArchiveMode]::Create)
foreach ($entry in $srcZip.Entries) {
  $normName = $entry.FullName -replace '\\', '/'
  if ($normName -eq "classes.dex") { continue }
  $isStored = ($normName -eq "resources.arsc")
  $level = if ($isStored) { [System.IO.Compression.CompressionLevel]::NoCompression } else { [System.IO.Compression.CompressionLevel]::Optimal }
  $newEntry = $dstZip.CreateEntry($normName, $level)
  $inS = $entry.Open()
  $outS = $newEntry.Open()
  $inS.CopyTo($outS)
  $inS.Close()
  $outS.Close()
}
$srcZip.Dispose()
$dexEntry = $dstZip.CreateEntry("classes.dex", [System.IO.Compression.CompressionLevel]::Optimal)
$dexIn = [System.IO.File]::OpenRead("$dexDir\classes.dex")
$dexOut = $dexEntry.Open()
$dexIn.CopyTo($dexOut)
$dexIn.Close()
$dexOut.Close()
$dstZip.Dispose()

& $zipalign -f 4 $fixedApk "$apkDir\aligned.apk"
if ($LASTEXITCODE -ne 0) { throw "zipalign failed" }

Write-Host "[6/6] Signing APK..."
$keystore = "$buildDir\debug.keystore"
& $keytoolExe -genkeypair -v -keystore $keystore -storepass android -alias androiddebugkey -keypass android -keyalg RSA -keysize 2048 -validity 10000 -dname "CN=Aidlink,O=Aidlink,C=IN" | Out-Null
if ($LASTEXITCODE -ne 0) { throw "keytool failed" }

$finalApk = (Resolve-Path ".").Path + "\Aidlink.apk"
& $apksigner sign --ks $keystore --ks-pass pass:android --key-pass pass:android --ks-key-alias androiddebugkey --out $finalApk "$apkDir\aligned.apk"
if ($LASTEXITCODE -ne 0) { throw "apksigner failed" }

& $apksigner verify --verbose $finalApk
if ($LASTEXITCODE -ne 0) { throw "apksigner verify failed" }

Write-Host ""
Write-Host "SUCCESS! APK built at: $finalApk"
Get-Item $finalApk | Select-Object FullName, Length, LastWriteTime
