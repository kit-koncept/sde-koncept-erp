# Copie des données de l'application (base PostgreSQL du PC) vers la base Supabase.
# Lancé par copier-vers-supabase.bat. Ne modifie pas la base du PC.
# Les mots de passe sont tapés dans cette fenêtre uniquement : ils ne sont ni affichés ni enregistrés.
# "Continue" : les avertissements de psql / pg_dump (sortie d'erreur) ne doivent pas interrompre le script ;
# chaque commande est contrôlée par son code de retour ($LASTEXITCODE).
$ErrorActionPreference = "Continue"
$racine = Split-Path -Parent $PSScriptRoot
if (-not (Test-Path (Join-Path $racine "package.json"))) { $racine = "C:\Projets\sde-koncept-erp" }
Set-Location $racine

function Arret([string]$texte) {
  Write-Host ""
  Write-Host "ARRET : $texte" -ForegroundColor Red
  Read-Host "Appuyez sur Entree pour fermer"
  exit 1
}
function Ok([string]$texte) { Write-Host "[OK] $texte" -ForegroundColor Green }

Write-Host "============================================================"
Write-Host "  Copie des donnees du PC vers Supabase"
Write-Host "============================================================"
Write-Host ""

# --- 1. Outils PostgreSQL du PC ----------------------------------------
$bin = Get-ChildItem "C:\Program Files\PostgreSQL\*\bin\pg_dump.exe" -ErrorAction SilentlyContinue |
  Sort-Object { [int]($_.Directory.Parent.Name -replace '\D', '') } -Descending | Select-Object -First 1
if (-not $bin) { Arret "PostgreSQL introuvable dans C:\Program Files\PostgreSQL." }
$pgDump = $bin.FullName
$psql = Join-Path $bin.DirectoryName "psql.exe"
Ok "Outils PostgreSQL : $($bin.DirectoryName)"

# --- 2. Base du PC (lue dans .env) ---------------------------------------
$envFichier = Join-Path $racine ".env"
if (-not (Test-Path $envFichier)) { Arret "Fichier .env introuvable dans $racine." }
$ligne = Get-Content $envFichier | Where-Object { $_ -match '^DATABASE_URL=' } | Select-Object -First 1
if (-not $ligne) { Arret "DATABASE_URL absente du fichier .env." }
$local = [uri](($ligne -replace '^DATABASE_URL=', '').Trim('"'))
$localUser = [uri]::UnescapeDataString($local.UserInfo.Split(':')[0])
$localMdp = [uri]::UnescapeDataString(($local.UserInfo.Split(':', 2))[1])
$localBase = $local.AbsolutePath.TrimStart('/')
$localPort = if ($local.Port -gt 0) { $local.Port } else { 5432 }

function PsqlLocal([string]$sql) {
  $env:PGPASSWORD = $localMdp; $env:PGSSLMODE = "prefer"
  $r = & $psql -h $local.Host -p $localPort -U $localUser -d $localBase -tAc $sql 2>&1
  if ($LASTEXITCODE -ne 0) { Arret "Lecture de la base du PC impossible : $r" }
  return ($r | Select-Object -First 1)
}

$appliquees = [int](PsqlLocal "select count(*) from _prisma_migrations where finished_at is not null and rolled_back_at is null")
$attendues = (Get-ChildItem (Join-Path $racine "prisma\schema\migrations") -Directory).Count
if ($appliquees -ne $attendues) {
  Arret "La base du PC n'est pas a jour ($appliquees/$attendues). Lancez d'abord mettre-a-jour-sde-koncept.bat, puis relancez ce fichier."
}
$fichesLocal = PsqlLocal "select count(*) from tiers_fiches"
$utilisateursLocal = PsqlLocal "select count(*) from utilisateurs"
Ok "Base du PC a jour : $fichesLocal fiche(s) tiers, $utilisateursLocal utilisateur(s)."

# --- 3. Base Supabase ----------------------------------------------------
Write-Host ""
Write-Host "Dans Supabase : bouton Connect (en haut) > onglet Connection String > Method : Session pooler."
Write-Host "Copiez l'adresse affichee (elle commence par postgresql://postgres.) et collez-la ici (clic droit)."
$adresse = (Read-Host "Adresse Session pooler").Trim()
if ($adresse -notmatch '^postgres(ql)?://') { Arret "Ce n'est pas une adresse de connexion PostgreSQL." }
if ($adresse -notmatch 'pooler\.supabase\.com:5432') { Arret "Il faut l'adresse 'Session pooler' (port 5432, ...pooler.supabase.com)." }
# Supabase affiche le mot de passe sous la forme [YOUR-PASSWORD] ou [YOUR-DATABASE-PASSWORD] selon les versions
$marque = '\[[A-Z-]*PASSWORD[A-Z-]*\]'
$aRemplacer = $adresse -match $marque
$sb = [uri]($adresse -replace $marque, 'x')
$sbUser = [uri]::UnescapeDataString($sb.UserInfo.Split(':')[0])
$sbMdp = $null
if (-not $aRemplacer -and $sb.UserInfo.Contains(':')) { $sbMdp = [uri]::UnescapeDataString(($sb.UserInfo.Split(':', 2))[1]) }
if (-not $sbMdp) {
  $s = Read-Host "Mot de passe de la base Supabase (rien ne s'affiche, c'est normal)" -AsSecureString
  $sbMdp = [Runtime.InteropServices.Marshal]::PtrToStringAuto([Runtime.InteropServices.Marshal]::SecureStringToBSTR($s))
}
$sbBase = $sb.AbsolutePath.TrimStart('/'); if (-not $sbBase) { $sbBase = "postgres" }

function PsqlSupabase([string[]]$arguments) {
  $env:PGPASSWORD = $sbMdp; $env:PGSSLMODE = "require"
  $r = & $psql -h $sb.Host -p 5432 -U $sbUser -d $sbBase @arguments 2>&1
  return @{ code = $LASTEXITCODE; sortie = $r }
}

$t = PsqlSupabase @("-tAc", "select count(*) from pg_tables where schemaname = 'public'")
if ($t.code -ne 0) { Arret "Connexion a Supabase impossible (mot de passe ou adresse ?) : $($t.sortie | Select-Object -First 3)" }
$tables = [int]($t.sortie | Select-Object -First 1)
if ($tables -gt 0) {
  Arret "La base Supabase contient deja $tables table(s) : la copie est faite pour une base vide. Rien n'a ete modifie."
}
Ok "Connexion a Supabase reussie, base vide."

# --- 4. Copie -------------------------------------------------------------
$dump = Join-Path $env:TEMP ("sde-koncept-" + [guid]::NewGuid().ToString("N") + ".sql")
try {
  Write-Host ""
  Write-Host "Lecture des donnees du PC..."
  $env:PGPASSWORD = $localMdp; $env:PGSSLMODE = "prefer"
  & $pgDump -h $local.Host -p $localPort -U $localUser -d $localBase --schema=public --no-owner --no-privileges --no-comments -f $dump
  if ($LASTEXITCODE -ne 0) { Arret "Lecture des donnees du PC impossible." }
  # Le schema public existe deja sur Supabase
  $contenu = Get-Content $dump -Encoding UTF8 | Where-Object { $_ -notmatch '^(CREATE SCHEMA public;|ALTER SCHEMA public OWNER)' }
  [IO.File]::WriteAllLines($dump, $contenu, (New-Object Text.UTF8Encoding($false)))
  Ok ("Donnees lues ({0:N1} Mo)." -f ((Get-Item $dump).Length / 1MB))

  Write-Host "Envoi vers Supabase (tout ou rien : en cas d'erreur, rien n'est garde)..."
  $r = PsqlSupabase @("-v", "ON_ERROR_STOP=1", "--single-transaction", "-q", "-o", "NUL", "-f", $dump)
  if ($r.code -ne 0) { Arret "Envoi impossible, rien n'a ete copie : $($r.sortie | Select-Object -Last 3)" }
  Ok "Donnees copiees."

  $r = PsqlSupabase @("-v", "ON_ERROR_STOP=1", "-q", "-f", (Join-Path $racine "scripts\securiser-supabase.sql"))
  if ($r.code -ne 0) { Arret "Securisation impossible : $($r.sortie | Select-Object -Last 3)" }
  Ok "Tables protegees contre l'acces public de Supabase."

  $fichesSb = (PsqlSupabase @("-tAc", "select count(*) from tiers_fiches")).sortie | Select-Object -First 1
  $utilisateursSb = (PsqlSupabase @("-tAc", "select count(*) from utilisateurs")).sortie | Select-Object -First 1
  if ("$fichesSb" -ne "$fichesLocal" -or "$utilisateursSb" -ne "$utilisateursLocal") {
    Arret "Controle : $fichesSb fiche(s) et $utilisateursSb utilisateur(s) sur Supabase, contre $fichesLocal et $utilisateursLocal sur le PC."
  }
  Ok "Controle : $fichesSb fiche(s) tiers et $utilisateursSb utilisateur(s), identiques au PC."
}
finally {
  if (Test-Path $dump) { Remove-Item $dump -Force }
  $env:PGPASSWORD = $null
}

Write-Host ""
Write-Host "============================================================" -ForegroundColor Green
Write-Host "  Copie terminee. Vos donnees sont sur Supabase."           -ForegroundColor Green
Write-Host "  A partir de maintenant, saisissez dans l'application EN LIGNE :"
Write-Host "  ce que vous saisiriez encore sur ce PC ne serait pas copie."
Write-Host "============================================================" -ForegroundColor Green
Read-Host "Appuyez sur Entree pour fermer"
