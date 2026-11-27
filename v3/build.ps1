# Gộp toàn bộ v3 thành 1 file HTML duy nhất (gửi qua Telegram / nhúng WebView)
$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$enc = New-Object System.Text.UTF8Encoding $false
$html = [IO.File]::ReadAllText("$root\index.html", $enc)
foreach ($f in @("lib/three.min.js", "data.js", "core.js", "icons.js", "scene.js", "ui.js", "arcade.js", "boot.js")) {
  $js = [IO.File]::ReadAllText((Join-Path $root $f), $enc)
  $html = $html.Replace("<script src=`"$f`"></script>", "<script>`n" + $js + "`n</script>")
}
$out = Join-Path (Split-Path -Parent $root) "vuon-tai-loc-v3.html"
[IO.File]::WriteAllText($out, $html, $enc)
"Built $out ($([math]::Round((Get-Item $out).Length / 1KB)) KB)"
