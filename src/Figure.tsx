type F={h:[number,number];b?:[number,number];t:string;l:string;a:string};
const figs:Record<string,F>={
tadasana:{h:[100,30],t:'M100 50V86',l:'M94 90L93 143H86M106 90L107 143H114',a:'M91 52L80 76L78 100M109 52L120 76L122 100'},
vrikshasana:{h:[100,37],t:'M100 56V89',l:'M105 93V144H114M95 93L62 108L101 106',a:'M93 58L82 36L99 9M107 58L118 36L101 9'},
'adho-mukha':{h:[58,117],t:'M103 49L71 98',l:'M106 48L134 96L160 143H148',a:'M71 98L53 120L33 143H24'},
'warrior-1':{h:[101,32],t:'M100 52V88',l:'M100 92L140 104V144H153M100 92L54 141L66 146',a:'M96 54L91 30L97 6M104 54L110 30L103 6'},
'warrior-2':{h:[100,35],b:[109,33],t:'M100 55V92',l:'M100 96L58 108L55 144H42M100 96L155 144H163',a:'M94 58H28M106 58H172'},
trikonasana:{h:[62,62],t:'M97 89L79 76',l:'M97 92L58 143H45M103 92L150 143L153 146',a:'M77 76L68 105L61 130M80 73L85 43L89 14'},
bhujangasana:{h:[52,87],t:'M100 137Q78 134 65 111',l:'M100 139L180 141',a:'M67 113L80 138L56 142'},
balasana:{h:[68,134],t:'M143 114Q116 95 87 123',l:'M145 118L112 141H166',a:'M89 125L62 142H32'},
bridge:{h:[29,135],t:'M49 138Q75 122 110 98',l:'M112 98L147 96L149 143H161',a:'M50 142H118'},
paschimottanasana:{h:[136,112],t:'M62 134Q76 102 118 114',l:'M62 139H168V122',a:'M112 114L138 129L165 125'},
'baddha-konasana':{h:[100,45],t:'M100 65V110',l:'M96 116L45 132L96 142M104 116L155 132L104 142',a:'M92 68L77 102L96 138M108 68L123 102L104 138'},
matsyendrasana:{h:[103,50],b:[93,48],t:'M100 128L102 72',l:'M98 134L55 141L128 143M104 132L82 92L66 141H54',a:'M94 76L69 98L84 75M111 76L132 108L140 142'},
navasana:{h:[50,62],t:'M97 134L62 83',l:'M100 136L167 72L175 66',a:'M70 92L130 91'},
savasana:{h:[28,135],t:'M49 138H104',l:'M106 139L178 142L181 130',a:'M52 138L76 145H108'}};
const Person=({f}:{f:F})=>(<g fill="none" strokeLinecap="round" strokeLinejoin="round">
<path d={f.l} stroke="#2f5d46" strokeWidth="9"/><path d={f.t} stroke="#d9854f" strokeWidth="15"/>
<path d={f.a} stroke="#a9674a" strokeWidth="6"/>
<circle cx={(f.b??[f.h[0],f.h[1]-9])[0]} cy={(f.b??[0,f.h[1]-9])[1]} r="5" fill="#26312c"/><circle cx={f.h[0]} cy={f.h[1]} r="10" fill="#a9674a"/></g>);
const cat:F={h:[47,115],b:[41,108],t:'M63 95Q97 48 132 95',l:'M134 97V141H172',a:'M62 96V143H52'};
const cow:F={h:[43,72],b:[46,63],t:'M63 93Q98 130 132 93',l:'M134 96V141H172',a:'M62 95V143H52'};
export default function Figure({id,label}:{id:string;label:string}){return(
<svg viewBox="0 0 200 160" role="img" aria-label={label}>
{id==='cat-cow'?<>{[cat,cow].map((f,i)=><g key={i} transform={`translate(${i*102-4} 30) scale(.55)`}><path d="M25 149H180" stroke="#b9c7b6" strokeWidth="3"/><Person f={f}/></g>)}<text x="50" y="135" textAnchor="middle" fontSize="11" fill="currentColor">Cat (exhale)</text><text x="152" y="135" textAnchor="middle" fontSize="11" fill="currentColor">Cow (inhale)</text></>
:<><path d="M15 149H185" stroke="#b9c7b6" strokeWidth="3" strokeLinecap="round"/><Person f={figs[id]}/></>}
</svg>)}
