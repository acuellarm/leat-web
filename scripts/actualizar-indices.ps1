# Regenera content/<carpeta>/_index.json con la lista de ficheros .json de
# cada carpeta (ignora los que empiezan por "_", como _plantilla.json).
# Tambien comprueba que cada JSON sea valido.
#
# Uso: doble clic en scripts\actualizar-indices.bat

$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$content = Join-Path $root 'content'
$utf8 = New-Object System.Text.UTF8Encoding $false
$errores = 0

foreach ($dir in Get-ChildItem $content -Directory) {
  $files = @(Get-ChildItem $dir.FullName -Filter '*.json' -File |
    Where-Object { -not $_.Name.StartsWith('_') } |
    Sort-Object Name)

  foreach ($f in $files) {
    try {
      [System.IO.File]::ReadAllText($f.FullName, $utf8) | ConvertFrom-Json | Out-Null
    } catch {
      Write-Host "  [ERROR] JSON no valido: content/$($dir.Name)/$($f.Name)" -ForegroundColor Red
      Write-Host "          $($_.Exception.Message)" -ForegroundColor DarkGray
      $errores++
    }
  }

  $lines = $files | ForEach-Object { '  "' + $_.Name + '"' }
  $json = if ($files.Count) { "[`n" + ($lines -join ",`n") + "`n]`n" } else { "[]`n" }
  [System.IO.File]::WriteAllText((Join-Path $dir.FullName '_index.json'), $json, $utf8)
  Write-Host ("  {0,-16} {1} elementos" -f $dir.Name, $files.Count)
}

if ($errores) {
  Write-Host "`n$errores fichero(s) con errores. Corrigelos: la web los ignorara." -ForegroundColor Yellow
} else {
  Write-Host "`nIndices actualizados correctamente." -ForegroundColor Green
}
