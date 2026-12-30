# The same work as bake.js for a computer without Node and Playwright: a small server that lets an ordinary browser do it.
#   perl tools/pvs/page.pl          then open http://localhost:8765/ in a window at least 768 wide.
#   The title counts the stations (about 6 minutes) and says "done"; a/pvs.json is written by then. Stop the server with Ctrl+C.
#   perl tools/pvs/page.pl x.json   only writes a/pvs.json from a kept result.
# It takes the page function out of bake.js, with three differences: queries are waited for by the clock, the picture is 1200 wide (at 500 far things thinner than a dot were missed), and the full reach is drawn (DET=1).
use strict;use warnings;use IO::Socket::INET;use JSON::PP;use File::Basename;
my $D=dirname(__FILE__);my $R="$D/../..";
sub slurp{open my $f,'<:raw',$_[0] or die "$_[0]: $!";local $/;<$f>}
sub run{my($W)=@_;my @S=sort{$a<=>$b}keys %$W;my %r;for my $j(0..$#S){for my $k(@{$W->{$S[$j]}}){my $q=$r{$k}||=[];if(@$q&&$q->[-1]>=$j-1){$q->[-1]=$j}else{push @$q,$j,$j}}}(\%r,scalar @S)}
sub keep{my $a=decode_json($_[0]);my($k,$n)=run($a->{out});my($b)=run($a->{outb});die "only $n stations\n" if $n<100;$k->{$_}||=[] for @{$a->{keys}};
 open my $o,'>:raw',"$R/a/pvs.json" or die $!;print $o JSON::PP->new->canonical->encode({step=>10,n=>$n,k=>$k,b=>$b,m=>$a->{m}});close $o;my $z=grep{!@$_}values %$k;print "stations $n pieces ".@{$a->{keys}}." never seen $z in mirrors ".keys(%$b)." bytes ".(-s "$R/a/pvs.json")."\n"}
if(@ARGV){keep(slurp($ARGV[0]));exit}
my($f)=slurp("$D/bake.js")=~/return p\.evaluate\((async\(.*?dup:L\.length-new Set\(L\.map\(PVS\.key\)\)\.size\}\}),\[k,N,STEP/s or die 'bake.js has changed';
$f=~s/setTimeout\(r,2\)/__mc(r)/ or die;$f=~s/st\.push\(\[/document.title=j+'\/'+S.length;st.push([/ or die;$f=~s/WebGLRenderTarget\(500,308\)/WebGLRenderTarget(1200,740)/ or die;
my $J=<<'JS';
window.__still=window.__nospan=1;window.__nopvs=1;/* a covered window draws no pictures: loading goes on by the clock */window.requestAnimationFrame=f=>setTimeout(()=>f(performance.now()),16);{const c=new MessageChannel(),Q=[];c.port1.onmessage=()=>Q.shift()();window.__mc=r=>{const t=performance.now(),f=()=>{if(performance.now()-t>3)r();else{Q.push(f);c.port2.postMessage(0)}};f()}}
addEventListener('load',async()=>{while(!document.getElementById('bar').hidden)await new Promise(r=>setTimeout(r,500));await new Promise(r=>setTimeout(r,4000));DET=1;try{const a=await __bake([0,1,10,null,'']);document.title=(await fetch('/__save',{method:'POST',body:JSON.stringify(a)})).ok?'done':'not saved'}catch(e){document.title='failed: '+e}});
JS
$J.="window.__bake=$f;";
my %T=(html=>'text/html; charset=utf-8',js=>'text/javascript',json=>'application/json',webp=>'image/webp',png=>'image/png',jpg=>'image/jpeg',mp3=>'audio/mpeg',glb=>'model/gltf-binary',svg=>'image/svg+xml');
my $s=IO::Socket::INET->new(LocalAddr=>'127.0.0.1',LocalPort=>8765,Listen=>64,ReuseAddr=>1) or die $!;$|=1;$SIG{CHLD}='IGNORE';print "http://localhost:8765/\n";
while(1){my $c=$s->accept or next;my $p=fork;if($p){close $c;next}binmode $c;my $l=<$c>//'';my $n=0;while(my $h=<$c>){$n=$1 if $h=~/^content-length:\s*(\d+)/i;last if $h=~/^\r?\n$/}
 my $say=sub{my($st,$t,$b)=@_;print $c "HTTP/1.1 $st\r\nContent-Type: $t\r\nContent-Length: ".length($b)."\r\nCache-Control: no-store\r\nConnection: close\r\n\r\n$b";close $c;exit};
 if($l=~m{^POST /__save }){my $b='';while(length($b)<$n){read($c,$b,$n-length($b),length($b)) or last}eval{keep($b);1}?$say->('200 OK','text/plain',''):$say->('500 Error','text/plain',"$@")}
 my($u)=$l=~/^GET ([^ ?#]+)/ or exit;$u=~s/%([0-9a-fA-F]{2})/chr hex $1/ge;$u.='index.html' if $u=~m{/$};$say->('404 Not Found','text/plain','') if $u=~/\.\./||!-f "$R$u";
 my $b=slurp("$R$u");$b=~s/<head>/<head><script>$J<\/script>/ if $u eq '/index.html';my($e)=$u=~/\.(\w+)$/;$say->('200 OK',$T{$e//''}//'application/octet-stream',$b)}
