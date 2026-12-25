#!/bin/sh
# Thống kê lượt truy cập theo ngày hoặc tháng, tách bot và người từ log nginx (định dạng combined).
# Dùng:  sh tools/log-report.sh access.log [day|month]
# Lấy log: Easypanel > service > Logs > tải xuống, hoặc: docker logs <container> > access.log
# Chỉ đếm trang (bỏ .js .css .svg .jpg ...), nên mỗi dòng gần như là một lượt xem trang.
f="${1:?Cần đường dẫn file log}"; by="${2:-day}"
awk -v by="$by" '
function bucket(t,  d,m,y){ split(t,a,"[/:\\[]"); m=sprintf("%02d",(index("JanFebMarAprMayJunJulAugSepOctNovDec",a[3])+2)/3); y=a[4]; d=a[2]; return by=="month" ? y"-"m : y"-"m"-"d }
{
  match($0,/\[[^]]+\]/); t=substr($0,RSTART,RLENGTH)
  split($0,q,"\""); req=q[2]; ua=q[6]; split(req,r," "); path=r[2]
  if (path ~ /\.(js|css|svg|jpg|png|ico|woff2?|map|txt|xml)(\?|$)/) next
  u=tolower(ua)
  if (u ~ /googlebot|google-inspectiontool|adsbot-google/) k="Googlebot"
  else if (u ~ /bingbot|bingpreview/) k="Bingbot"
  else if (u ~ /gptbot|chatgpt-user|oai-searchbot|claudebot|claude-web|perplexity|google-extended|ccbot|bytespider|amazonbot|applebot/) k="Bot AI"
  else if (u ~ /bot|spider|crawl|slurp|curl|wget|python|go-http|headless|monitor|uptime|scan/ || ua=="-" || ua=="") k="Bot khác"
  else k="Người"
  b=bucket(t); c[b SUBSEP k]++; days[b]=1; kinds[k]=1
}
END {
  printf "%-10s %9s %9s %9s %9s %9s\n","Kỳ","Người","Googlebot","Bingbot","Bot AI","Bot khác"
  n=asorti(days,s)
  for(i=1;i<=n;i++){ b=s[i]; printf "%-10s %9d %9d %9d %9d %9d\n",b,c[b SUBSEP "Người"],c[b SUBSEP "Googlebot"],c[b SUBSEP "Bingbot"],c[b SUBSEP "Bot AI"],c[b SUBSEP "Bot khác"] }
}' "$f"
