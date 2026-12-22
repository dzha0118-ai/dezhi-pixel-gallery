param([string]$FFmpeg = "ffmpeg")
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$source = Join-Path $root 'assets/momenta-culture-v09.mp4'
$output = Join-Path $root 'assets/fast'
New-Item -ItemType Directory -Force -Path $output | Out-Null
function Convert-GalleryFilm($size, $resolution, $crf, $rate, $buffer, $audio) {
    $target = Join-Path $output "culture-v09-$size.mp4"
    & $FFmpeg -nostdin -hide_banner -loglevel warning -y -i $source -map_metadata -1 `
        -vf "scale=${resolution}:flags=lanczos,setsar=1" -c:v libx264 -preset medium -threads 5 `
        -crf $crf -maxrate $rate -bufsize $buffer -g 48 -keyint_min 24 -pix_fmt yuv420p `
        -c:a aac -b:a $audio -ac 2 -movflags +faststart $target
    if ($LASTEXITCODE) { throw "Encoding failed for $size" }
    Get-Item -LiteralPath $target | Select-Object Name, Length
}
Convert-GalleryFilm 360 '640:360' 28 '300k' '600k' '56k'
Convert-GalleryFilm 480 '854:480' 25 '540k' '900k' '80k'
Convert-GalleryFilm 720 '1280:720' 23 '1150k' '1800k' '96k'
