# miyagi-data 生データ取得（PowerShell）。キーは入力を求め、画面にもファイルにも残さない
$ErrorActionPreference = "Continue"
$out = Join-Path $env:USERPROFILE "Downloads\miyagi_raw"; New-Item -ItemType Directory -Force -Path $out | Out-Null
$sec = Read-Host "e-Stat の appId を貼り付けて Enter" -AsSecureString
$k = [Runtime.InteropServices.Marshal]::PtrToStringAuto([Runtime.InteropServices.Marshal]::SecureStringToBSTR($sec)).Trim()
$api = "https://api.e-stat.go.jp/rest/3.0/app/json/"
$ok = 0; $ng = @()
$reqs = @(
  @("ssds_vital.json", "getStatsData?statsDataId=0000020101&cdCat01=A4101,A4200,A5103,A5104,A9101,A9201&cdArea=04100,04202,04203,04205,04206,04207,04208,04209,04211,04212,04213,04214,04215,04216,04301,04302,04321,04322,04323,04324,04341,04361,04362,04401,04404,04406,04421,04422,04424,04444,04445,04501,04505,04581,04606,04423,04604&metaGetFlg=N&cntGetFlg=N&limit=100000"),
  @("ssds_vital_pref.json", "getStatsData?statsDataId=0000010101&cdCat01=A4101,A4200,A5103,A5104,A9101,A9201&cdArea=04000&metaGetFlg=N&cntGetFlg=N&limit=100000"),
  @("ssds_household.json", "getStatsData?statsDataId=0000020101&cdCat01=A1419,A1700,A1801,A7101,A710101,A810102,A810105,A8201,A8301&cdArea=04100,04202,04203,04205,04206,04207,04208,04209,04211,04212,04213,04214,04215,04216,04301,04302,04321,04322,04323,04324,04341,04361,04362,04401,04404,04406,04421,04422,04424,04444,04445,04501,04505,04581,04606,04423,04604&metaGetFlg=N&cntGetFlg=N&limit=100000"),
  @("ssds_household_pref.json", "getStatsData?statsDataId=0000010101&cdCat01=A1419,A1700,A1801,A7101,A710101,A810102,A810105,A8201,A8301&cdArea=04000&metaGetFlg=N&cntGetFlg=N&limit=100000"),
  @("ssds_medical.json", "getStatsData?statsDataId=0000020109&cdCat01=I5101,I510120,I5102,I5103,I5211,I5212,I6100,I6200,I6300&cdArea=04100,04202,04203,04205,04206,04207,04208,04209,04211,04212,04213,04214,04215,04216,04301,04302,04321,04322,04323,04324,04341,04361,04362,04401,04404,04406,04421,04422,04424,04444,04445,04501,04505,04581,04606,04423,04604&metaGetFlg=N&cntGetFlg=N&limit=100000"),
  @("ssds_medical_pref.json", "getStatsData?statsDataId=0000010109&cdCat01=I5101,I510120,I5102,I5103,I5211,I5212,I6100,I6200,I6300&cdArea=04000&metaGetFlg=N&cntGetFlg=N&limit=100000"),
  @("ssds_welfare.json", "getStatsData?statsDataId=0000020110&cdCat01=J230121,J230124,J230127,J230128,J230221,J230222,J230421,J230422,J4101&cdArea=04100,04202,04203,04205,04206,04207,04208,04209,04211,04212,04213,04214,04215,04216,04301,04302,04321,04322,04323,04324,04341,04361,04362,04401,04404,04406,04421,04422,04424,04444,04445,04501,04505,04581,04606,04423,04604&metaGetFlg=N&cntGetFlg=N&limit=100000"),
  @("ssds_welfare_pref.json", "getStatsData?statsDataId=0000010110&cdCat01=J230121,J230124,J230127,J230128,J230221,J230222,J230421,J230422,J4101&cdArea=04000&metaGetFlg=N&cntGetFlg=N&limit=100000"),
  @("ssds_env.json", "getStatsData?statsDataId=0000020108&cdCat01=H550701,H5508,H5608,H5609,H5610,H5614,H5615&cdArea=04100,04202,04203,04205,04206,04207,04208,04209,04211,04212,04213,04214,04215,04216,04301,04302,04321,04322,04323,04324,04341,04361,04362,04401,04404,04406,04421,04422,04424,04444,04445,04501,04505,04581,04606,04423,04604&metaGetFlg=N&cntGetFlg=N&limit=100000"),
  @("ssds_env_pref.json", "getStatsData?statsDataId=0000010108&cdCat01=H550701,H5508,H5608,H5609,H5610,H5614,H5615&cdArea=04000&metaGetFlg=N&cntGetFlg=N&limit=100000"),
  @("ssds_economy.json", "getStatsData?statsDataId=0000020103&cdCat01=C120110,C120120,C3107,C3401,C3403,C3404&cdArea=04100,04202,04203,04205,04206,04207,04208,04209,04211,04212,04213,04214,04215,04216,04301,04302,04321,04322,04323,04324,04341,04361,04362,04401,04404,04406,04421,04422,04424,04444,04445,04501,04505,04581,04606,04423,04604&metaGetFlg=N&cntGetFlg=N&limit=100000"),
  @("ssds_economy_pref.json", "getStatsData?statsDataId=0000010103&cdCat01=C120110,C120120,C3107,C3401,C3403,C3404&cdArea=04000&metaGetFlg=N&cntGetFlg=N&limit=100000"),
  @("ssds_school.json", "getStatsData?statsDataId=0000020105&cdCat01=E1101,E1501,E2101,E2401,E2501,E3101,E3401,E3501,E4101,E4501&cdArea=04100,04202,04203,04205,04206,04207,04208,04209,04211,04212,04213,04214,04215,04216,04301,04302,04321,04322,04323,04324,04341,04361,04362,04401,04404,04406,04421,04422,04424,04444,04445,04501,04505,04581,04606,04423,04604&metaGetFlg=N&cntGetFlg=N&limit=100000"),
  @("ssds_school_pref.json", "getStatsData?statsDataId=0000010105&cdCat01=E1101,E1501,E2101,E2401,E2501,E3101,E3401,E3501,E4101,E4501&cdArea=04000&metaGetFlg=N&cntGetFlg=N&limit=100000"),
  @("ssds_jobless.json", "getStatsData?statsDataId=0000020106&cdCat01=F1101,F1102,F1107,F2116&cdArea=04100,04202,04203,04205,04206,04207,04208,04209,04211,04212,04213,04214,04215,04216,04301,04302,04321,04322,04323,04324,04341,04361,04362,04401,04404,04406,04421,04422,04424,04444,04445,04501,04505,04581,04606,04423,04604&metaGetFlg=N&cntGetFlg=N&limit=100000"),
  @("ssds_jobless_pref.json", "getStatsData?statsDataId=0000010106&cdCat01=F1101,F1102,F1107,F2116&cdArea=04000&metaGetFlg=N&cntGetFlg=N&limit=100000"),
  @("ssds_education.json", "getStatsData?statsDataId=0000020105&cdCat01=E9101,E9102,E9103,E9105,E9106&cdArea=04100,04202,04203,04205,04206,04207,04208,04209,04211,04212,04213,04214,04215,04216,04301,04302,04321,04322,04323,04324,04341,04361,04362,04401,04404,04406,04421,04422,04424,04444,04445,04501,04505,04581,04606,04423,04604&metaGetFlg=N&cntGetFlg=N&limit=100000"),
  @("ssds_education_pref.json", "getStatsData?statsDataId=0000010105&cdCat01=E9101,E9102,E9103,E9105,E9106&cdArea=04000&metaGetFlg=N&cntGetFlg=N&limit=100000"),
  @("ssds_farm.json", "getStatsData?statsDataId=0000020103&cdCat01=C310201,C310202,C310211,C310212,C3109&cdArea=04100,04202,04203,04205,04206,04207,04208,04209,04211,04212,04213,04214,04215,04216,04301,04302,04321,04322,04323,04324,04341,04361,04362,04401,04404,04406,04421,04422,04424,04444,04445,04501,04505,04581,04606,04423,04604&metaGetFlg=N&cntGetFlg=N&limit=100000"),
  @("ssds_farm_pref.json", "getStatsData?statsDataId=0000010103&cdCat01=C310201,C310202,C310211,C310212,C3109&cdArea=04000&metaGetFlg=N&cntGetFlg=N&limit=100000"),
  @("building_2011_2019.json", "getStatsData?statsDataId=0003114492&cdArea=04000,04100,04202,04203,04205,04206,04207,04208,04209,04211,04212,04213,04214,04215,04216,04301,04302,04321,04322,04323,04324,04341,04361,04362,04401,04404,04406,04421,04422,04424,04444,04445,04501,04505,04581,04606,04423,04604&metaGetFlg=Y&cntGetFlg=N&limit=100000"),
  @("building_2020_.json", "getStatsData?statsDataId=0004019181&cdArea=04000,04100,04202,04203,04205,04206,04207,04208,04209,04211,04212,04213,04214,04215,04216,04301,04302,04321,04322,04323,04324,04341,04361,04362,04401,04404,04406,04421,04422,04424,04444,04445,04501,04505,04581,04606,04423,04604&metaGetFlg=Y&cntGetFlg=N&limit=100000"),
  @("building_pref.json", "getStatsData?statsDataId=0003114510&cdArea=04000&metaGetFlg=Y&cntGetFlg=N&limit=100000"),
  @("list_jukishin.json", "getStatsList?statsCode=00200241&searchWord=%E5%B8%82%E5%8C%BA%E7%94%BA%E6%9D%91&limit=300"),
  @("list_iryou.json", "getStatsList?statsCode=00450021&searchWord=%E5%B8%82%E5%8C%BA%E7%94%BA%E6%9D%91&limit=300"),
  @("list_keizai.json", "getStatsList?statsCode=00200553&searchWord=%E5%B8%82%E5%8C%BA%E7%94%BA%E6%9D%91&limit=300")
)
foreach ($r in $reqs) {
  try { Invoke-WebRequest -UseBasicParsing -Uri ($api + $r[1] + "&lang=J&appId=" + $k) -OutFile (Join-Path $out $r[0]) -TimeoutSec 180; $ok++; Write-Host "ok " $r[0] }
  catch { $ng += $r[0]; Write-Host "NG " $r[0] $_.Exception.Message }
}
$files = @(
  @("census_2020.xlsx", "000032143614"),
  @("census_2015.xls", "000031594311"),
  @("census_2010.xls", "000012777573")
)
foreach ($f in $files) {
  try { Invoke-WebRequest -UseBasicParsing -Uri ("https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=" + $f[1]) -OutFile (Join-Path $out $f[0]) -TimeoutSec 180; $ok++; Write-Host "ok " $f[0] }
  catch { $ng += $f[0]; Write-Host "NG " $f[0] $_.Exception.Message }
}
$k = $null
Write-Host ""; Write-Host ("OK: " + $ok + "  NG: " + $ng.Count + "  " + ($ng -join ", "))
