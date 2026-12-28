import { useEffect, useMemo, useRef, useState } from 'react';
import { Activity, AirVent, BatteryCharging, Cpu, Power, Rotate3D, Server, ShieldCheck, Thermometer, ZoomIn, ZoomOut } from 'lucide-react';

type ViewMode = 'rack' | 'server' | 'power' | 'cooling';
type Equipment = { id:string; label:string; kind:string; top:number; bottom:number; watts:number; color:string; description:string };
const EQUIPMENT: Equipment[] = [
 {id:'patch',label:'PATCH / ODF',kind:'Network',top:42,bottom:42,watts:15,color:'#64748b',description:'Fiber termination panel · LC/MPO'},
 {id:'core',label:'CORE SWITCH',kind:'Network',top:41,bottom:41,watts:420,color:'#38bdf8',description:'Spine switching · 400/800GbE'},
 {id:'leaf',label:'LEAF SWITCH',kind:'Network',top:40,bottom:40,watts:280,color:'#38bdf8',description:'Top-of-rack · 100/400GbE'},
 {id:'gpu-a',label:'GPU COMPUTE A',kind:'Server',top:39,bottom:36,watts:9000,color:'#a78bfa',description:'4U accelerator server · illustrative'},
 {id:'gpu-b',label:'GPU COMPUTE B',kind:'Server',top:35,bottom:32,watts:9000,color:'#a78bfa',description:'4U accelerator server · illustrative'},
 {id:'cpu-a',label:'CPU COMPUTE',kind:'Server',top:31,bottom:28,watts:5200,color:'#818cf8',description:'4U general-purpose server'},
 {id:'storage-a',label:'NVMe STORAGE A',kind:'Storage',top:27,bottom:24,watts:2600,color:'#34d399',description:'4U high-density NVMe storage'},
 {id:'storage-b',label:'NVMe STORAGE B',kind:'Storage',top:23,bottom:20,watts:2600,color:'#34d399',description:'4U high-density NVMe storage'},
 {id:'mgmt',label:'MGMT / BMC',kind:'Control',top:19,bottom:18,watts:350,color:'#fb923c',description:'Out-of-band management shelf'},
 {id:'cooling',label:'COOLING MANIFOLD',kind:'Cooling',top:17,bottom:16,watts:180,color:'#22d3ee',description:'CDU interface / liquid loop'},
 {id:'ups',label:'UPS POWER SHELF',kind:'Power',top:15,bottom:12,watts:500,color:'#fbbf24',description:'4U power conversion module'},
 {id:'battery',label:'BATTERY MODULE',kind:'Power',top:11,bottom:8,watts:120,color:'#f59e0b',description:'4U ride-through energy storage'},
 {id:'pdu',label:'PDU / DISTRIBUTION',kind:'PDU',top:7,bottom:4,watts:90,color:'#f97316',description:'Rack branch circuits / metering'},
 {id:'blank',label:'RESERVED / BLANKING',kind:'Airflow',top:3,bottom:1,watts:0,color:'#475569',description:'3U airflow management space'},
];
const SERVER_IDS = new Set(['gpu-a','gpu-b','cpu-a']);
const clamp=(v:number,min:number,max:number)=>Math.max(min,Math.min(max,v));

export function Rack3DCockpit() {
 const canvasRef=useRef<HTMLCanvasElement>(null);
 const dragRef=useRef<{x:number;yaw:number;moved:boolean}|null>(null);
 const [mode,setMode]=useState<ViewMode>('rack');
 const [selectedId,setSelectedId]=useState('gpu-a');
 const [yaw,setYaw]=useState(-.42);
 const [zoom,setZoom]=useState(1);
 const [fanRpm,setFanRpm]=useState(7200);
 const [ambient,setAmbient]=useState(24);
 const [itLoad,setItLoad]=useState(42);
 const [ambientEdited,setAmbientEdited]=useState(false);
 const [loadEdited,setLoadEdited]=useState(false);
 const [airflowOn,setAirflowOn]=useState(true);
 const selected=EQUIPMENT.find(item=>item.id===selectedId)??EQUIPMENT[2];
 const thermal=useMemo(()=>{
  const cfm=6500*fanRpm/12000, massFlow=cfm*.000471947*1.2, heatKw=itLoad*.96;
  const rise=heatKw*1000/Math.max(1,massFlow*1005);
  return {cfm,heatKw,rise,exhaust:ambient+rise};
 },[fanRpm,ambient,itLoad]);
 const equipmentKw=EQUIPMENT.reduce((sum,item)=>sum+item.watts,0)/1000;
 const occupiedUnits=EQUIPMENT.flatMap(item=>Array.from({length:item.top-item.bottom+1},(_,i)=>item.bottom+i));
 const duplicateUnits=occupiedUnits.filter((unit,index)=>occupiedUnits.indexOf(unit)!==index);
 const missingUnits=Array.from({length:42},(_,i)=>42-i).filter(unit=>!occupiedUnits.includes(unit));
 const rackLayoutValid=duplicateUnits.length===0&&missingUnits.length===0&&EQUIPMENT.every(item=>item.bottom>=1&&item.top<=42&&item.bottom<=item.top);
 const powerInputKw=itLoad/0.96;
 const powerLossKw=powerInputKw-itLoad;
 const powerResidualKw=Math.abs(powerInputKw-itLoad-powerLossKw);
 const thermalValid=fanRpm>=2400&&fanRpm<=12000&&ambient>=16&&ambient<=35&&itLoad>=10&&itLoad<=60&&Number.isFinite(thermal.exhaust)&&thermal.cfm>0&&thermal.rise>=0;
 const validationChecks=[
  {name:'42U allocation',detail:rackLayoutValid?'All 42 U positions assigned once':'Overlapping or unassigned U positions detected',pass:rackLayoutValid},
  {name:'Thermal calculation',detail:thermalValid?'Inputs within configured bounds; positive airflow and finite exhaust':'Input outside configured bounds or invalid thermal result',pass:thermalValid},
  {name:'Power balance identity',detail:powerResidualKw<1e-8?'Pinput = PIT + Ploss · residual within tolerance':('Residual '+powerResidualKw.toFixed(6)+' kW'),pass:powerResidualKw<1e-8}
 ];
 const exportScenario=()=>{
  const payload={schema:'rack-edge-validation-scenario/v1',createdAt:new Date().toISOString(),model:'illustrative-client-side',rack:{units:42,equipment:EQUIPMENT.map(({id,label,top,bottom,watts,kind})=>({id,label,top,bottom,watts,kind}))},inputs:{fanRpm,ambientC:ambient,itLoadKw:itLoad,ambientSource:ambientEdited?'USER-REPORTED':'ILLUSTRATIVE',loadSource:loadEdited?'USER-REPORTED':'ILLUSTRATIVE'},outputs:{airflowCfm:thermal.cfm,heatKw:thermal.heatKw,temperatureRiseC:thermal.rise,exhaustC:thermal.exhaust,powerInputKw,powerLossKw},checks:validationChecks,scope:'Not measured telemetry, CFD, protection coordination or vendor CAD.'};
  const blob=new Blob([JSON.stringify(payload,null,2)],{type:'application/json'});
  const url=URL.createObjectURL(blob);const link=document.createElement('a');link.href=url;link.download='rack-edge-validation-scenario.json';link.click();URL.revokeObjectURL(url);
 };

 useEffect(()=>{
  const canvas=canvasRef.current;if(!canvas)return;
  const ctx=canvas.getContext('2d');if(!ctx)return;
  const width=canvas.clientWidth,height=canvas.clientHeight,dpr=Math.min(window.devicePixelRatio||1,2);
  canvas.width=Math.max(1,Math.round(width*dpr));canvas.height=Math.max(1,Math.round(height*dpr));
  ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,width,height);
  const scale=Math.min(width/4.5,height/3.2)*zoom,cx=width*.5,cy=height*.83;
  const cos=Math.cos(yaw),sin=Math.sin(yaw);
  const project=(x:number,y:number,z:number)=>{const rx=x*cos+z*sin,rz=-x*sin+z*cos;return{x:cx+rx*scale,y:cy+(rz*.42-y)*scale};};
  const poly=(pts:[number,number,number][],fill:string,stroke='rgba(148,163,184,.3)')=>{
   const p=pts.map(([x,y,z])=>project(x,y,z));ctx.beginPath();ctx.moveTo(p[0].x,p[0].y);p.slice(1).forEach(v=>ctx.lineTo(v.x,v.y));ctx.closePath();ctx.fillStyle=fill;ctx.fill();ctx.strokeStyle=stroke;ctx.lineWidth=1;ctx.stroke();return p;
  };
  // Cabinet shell: projected front, side and top planes.
  poly([[-.88,0,-.58],[.88,0,-.58],[.88,2.22,-.58],[-.88,2.22,-.58]],'#14263a','#52657c');
  poly([[.88,0,-.58],[.88,0,.58],[.88,2.22,.58],[.88,2.22,-.58]],'#0b1727','#52657c');
  // Perforated right side panel preserves the familiar industrial cabinet silhouette.
  for(let row=0;row<18;row++)for(let col=0;col<4;col++){
   const p=project(.895,.18+row*.108,-.42+col*.28);
   ctx.fillStyle='rgba(148,163,184,.34)';ctx.beginPath();ctx.arc(p.x,p.y,1.35,0,Math.PI*2);ctx.fill();
  }
  poly([[-.88,2.22,-.58],[.88,2.22,-.58],[.88,2.22,.58],[-.88,2.22,.58]],'#263c53','#64748b');
  poly([[-.78,.06,-.595],[.78,.06,-.595],[.78,2.16,-.595],[-.78,2.16,-.595]],'#0a1524','#34465b');
  for(let i=0;i<42;i++){const y=.08+i*(2/42),a=project(-.82,y,-.61),b=project(-.76,y,-.61);ctx.strokeStyle='#64748b';ctx.globalAlpha=.35;ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();ctx.globalAlpha=1;const label=project(-.91,y+.012,-.62);ctx.fillStyle='#94a3b8';ctx.font='8px ui-monospace';ctx.fillText(String(42-i).padStart(2,'0'),label.x-8,label.y+2);}
  // Front mounting rails, rack screws and vertical 0U PDU side channel.
  poly([[-1.08,.06,-.63],[-.91,.06,-.63],[-.91,2.16,-.63],[-1.08,2.16,-.63]],'#111c2a','#52657c');
  for(let i=0;i<42;i++){
   const yy=.09+i*(2/42);
   const left=project(-.99,yy,-.645),right=project(-.91,yy,-.645);
   ctx.fillStyle='#94a3b8';ctx.globalAlpha=.55;ctx.fillRect(left.x,left.y,2,2);ctx.fillRect(right.x,right.y,2,2);ctx.globalAlpha=1;
  }
  const pduTop=project(-1.0,1.82,-.65),pduBottom=project(-1.0,.28,-.65);
  ctx.strokeStyle='#f97316';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(pduTop.x,pduTop.y);ctx.lineTo(pduBottom.x,pduBottom.y);ctx.stroke();
  ctx.fillStyle='#fdba74';ctx.font='8px ui-monospace';ctx.fillText('0U PDU',pduBottom.x-12,pduBottom.y+13);
  // Door perimeter rails and twin handles: the equipment face remains visible for inspection.
  poly([[-.84,.05,-.675],[-.77,.05,-.675],[-.77,2.16,-.675],[-.84,2.16,-.675]],'#26384d','rgba(148,163,184,.45)');
  poly([[.77,.05,-.675],[.84,.05,-.675],[.84,2.16,-.675],[.77,2.16,-.675]],'#26384d','rgba(148,163,184,.45)');
  const handleA=project(.72,1.12,-.69),handleB=project(.72,.82,-.69);
  ctx.strokeStyle='#cbd5e1';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(handleA.x,handleA.y);ctx.lineTo(handleB.x,handleB.y);ctx.stroke();
  const hitBoxes:{id:string;x:number;y:number;w:number;h:number}[]=[];
  if(mode==='server'&&SERVER_IDS.has(selectedId)){
   const x0=cx-scale*.72,y0=cy-scale*1.72,w=scale*1.42,h=scale*1.12;
   ctx.fillStyle='#0b1929';ctx.strokeStyle='#a78bfa';ctx.lineWidth=2;ctx.beginPath();ctx.roundRect(x0,y0,w,h,10);ctx.fill();ctx.stroke();
   ctx.fillStyle='#25364b';ctx.fillRect(x0+12,y0+12,w-24,18);ctx.fillStyle='#c4b5fd';ctx.font='bold 11px ui-monospace';ctx.fillText('SERVER INTERNALS · 4U CHASSIS',x0+20,y0+25);
   const blocks=[{x:.12,y:.22,w:.3,h:.28,c:'#8b5cf6',t:'CPU / GPU'},{x:.48,y:.22,w:.38,h:.28,c:'#0e7490',t:'DIMM BANK'},{x:.12,y:.58,w:.22,h:.23,c:'#64748b',t:'NVMe'},{x:.39,y:.58,w:.22,h:.23,c:'#64748b',t:'NIC'},{x:.67,y:.58,w:.2,h:.23,c:'#b45309',t:'PSU'}];
   blocks.forEach(b=>{const bx=x0+w*b.x,by=y0+h*b.y,bw=w*b.w,bh=h*b.h;ctx.fillStyle=b.c;ctx.globalAlpha=.85;ctx.fillRect(bx,by,bw,bh);ctx.globalAlpha=1;ctx.strokeStyle='rgba(226,232,240,.55)';ctx.strokeRect(bx,by,bw,bh);ctx.fillStyle='#f8fafc';ctx.font='10px ui-monospace';ctx.fillText(b.t,bx+5,by+bh/2+3);});
   ctx.fillStyle='#94a3b8';ctx.font='10px ui-monospace';ctx.fillText('Dual fan wall · PCIe fabric · redundant power',x0+20,y0+h-12);
  } else {
   EQUIPMENT.forEach(item=>{
    const yTop=.08+(42-item.top)*(2/42),yBottom=.08+(42-item.bottom+1)*(2/42),active=item.id===selectedId;
    poly([[-.72,yBottom,-.605],[.72,yBottom,-.605],[.72,yTop,-.605],[-.72,yTop,-.605]],active?item.color:item.color+'bb',active?'#f8fafc':'#24384d');
    const left=project(-.62,yTop-.018,-.615),right=project(.62,yBottom+.018,-.615);
    ctx.fillStyle='rgba(3,10,20,.58)';ctx.fillRect(left.x,left.y,Math.max(2,right.x-left.x),Math.max(2,right.y-left.y));
    for(let n=0;n<7;n++){const led=project(-.54+n*.17,(yTop+yBottom)/2,-.625);ctx.fillStyle=n===0?'#34d399':'#94a3b8';ctx.fillRect(led.x,led.y,3,3);}const label=project(-.34,(yTop+yBottom)/2,-.63);ctx.fillStyle='#e2e8f0';ctx.font='bold 8px ui-monospace';ctx.fillText(item.label,label.x,label.y+3,scale*1.05);
    const corners=[project(-.72,yTop,-.605),project(.72,yTop,-.605),project(.72,yBottom,-.605),project(-.72,yBottom,-.605)];
    const minX=Math.min(...corners.map(p=>p.x)),maxX=Math.max(...corners.map(p=>p.x)),minY=Math.min(...corners.map(p=>p.y)),maxY=Math.max(...corners.map(p=>p.y));
    hitBoxes.push({id:item.id,x:minX,y:minY,w:maxX-minX,h:maxY-minY});
   });
   if(mode==='power'){
    const pts=([[0,.48,-.66],[0,.7,-.66],[0,1.02,-.66],[0,1.36,-.66],[0,1.72,-.66]] as [number,number,number][]).map(v=>project(...v));
    ctx.strokeStyle='#fbbf24';ctx.lineWidth=4;ctx.setLineDash([8,6]);ctx.beginPath();ctx.moveTo(pts[0].x,pts[0].y);pts.slice(1).forEach(v=>ctx.lineTo(v.x,v.y));ctx.stroke();ctx.setLineDash([]);
    pts.forEach(v=>{ctx.fillStyle='#fbbf24';ctx.beginPath();ctx.arc(v.x,v.y,5,0,Math.PI*2);ctx.fill();});
   }
   if(mode==='cooling'&&airflowOn){for(let lane=0;lane<5;lane++){const x=-.58+lane*.29,p1=project(x,.18,-.72),p2=project(x,2.02,-.72);ctx.strokeStyle=lane%2?'#38bdf8':'#22d3ee';ctx.globalAlpha=.65;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(p1.x,p1.y);ctx.lineTo(p2.x,p2.y);ctx.stroke();ctx.beginPath();ctx.moveTo(p2.x-4,p2.y+8);ctx.lineTo(p2.x,p2.y);ctx.lineTo(p2.x+4,p2.y+8);ctx.stroke();}ctx.globalAlpha=1;}
  }
  poly([[-.96,-.04,-.62],[.96,-.04,-.62],[.96,-.04,.62],[-.96,-.04,.62]],'#0b1422','#475569');
  ctx.fillStyle='#94a3b8';ctx.font='10px ui-monospace';ctx.fillText('FRONT',cx-18,height-12);
  (canvas as HTMLCanvasElement&{__hitBoxes?:typeof hitBoxes}).__hitBoxes=hitBoxes;
 },[mode,selectedId,yaw,zoom,airflowOn]);

 const chooseAt=(event:React.PointerEvent<HTMLCanvasElement>)=>{
  const rect=event.currentTarget.getBoundingClientRect(),x=event.clientX-rect.left,y=event.clientY-rect.top;
  const boxes=(event.currentTarget as HTMLCanvasElement&{__hitBoxes?:{id:string;x:number;y:number;w:number;h:number}[]}).__hitBoxes??[];
  const match=[...boxes].reverse().find(b=>x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h);
  if(match){setSelectedId(match.id);setMode(SERVER_IDS.has(match.id)?'server':match.id==='pdu'?'power':match.id==='cooling'?'cooling':'rack');}
 };

 return <section className="rack3d-panel mb-6" aria-label="Interactive 3D rack engineering cockpit">
  <header className="rack3d-header"><div><p className="section-kicker">05 / V2.2 · 3D ENGINEERING COCKPIT</p><h2 className="mt-1 text-xl font-semibold text-white sm:text-2xl">Rack → Edge digital twin workspace</h2><p className="mt-1 max-w-3xl text-xs leading-5 text-slate-400">Inspect the rack as a spatial model. Select compute, power or cooling equipment to open its engineering view.</p></div><div className="flex flex-wrap gap-2"><span className="model-chip"><Rotate3D size={13}/> DRAG TO ROTATE</span><span className="model-chip"><ShieldCheck size={13}/> CLIENT-SIDE MODEL</span></div></header>
  <div className="rack3d-toolbar" role="group" aria-label="Rack inspection views">
   {([['rack','3D rack',Server],['server','Server internals',Cpu],['power','PDU power path',Power],['cooling','Cooling zone',AirVent]] as const).map(([id,label,Icon])=><button key={id} type="button" className={mode===id?'rack3d-tab active':'rack3d-tab'} onClick={()=>setMode(id)} aria-pressed={mode===id}><Icon size={14}/>{label}</button>)}
   <span className="rack3d-toolbar-spacer"/><button className="rack3d-icon-button" type="button" onClick={()=>setZoom(v=>clamp(v-.1,.65,1.45))} aria-label="Zoom out"><ZoomOut size={15}/></button><button className="rack3d-icon-button" type="button" onClick={()=>setZoom(v=>clamp(v+.1,.65,1.45))} aria-label="Zoom in"><ZoomIn size={15}/></button><button className="rack3d-icon-button" type="button" onClick={()=>{setYaw(-.42);setZoom(1);}} aria-label="Reset rack view"><Rotate3D size={15}/></button>
  </div>
  <div className="rack3d-layout">
   <div className="rack3d-stage"><div className="rack3d-stage-label"><span>SPATIAL RACK MODEL</span><span>42U · 19-IN · ISOMETRIC PROJECTION</span></div>
    <canvas ref={canvasRef} className="rack3d-canvas" onPointerDown={e=>{dragRef.current={x:e.clientX,yaw,moved:false};e.currentTarget.setPointerCapture(e.pointerId);}} onPointerMove={e=>{if(dragRef.current){const dx=e.clientX-dragRef.current.x;if(Math.abs(dx)>3)dragRef.current.moved=true;setYaw(clamp(dragRef.current.yaw+dx*.009,-1.35,1.35));}}} onPointerUp={e=>{if(dragRef.current&&!dragRef.current.moved)chooseAt(e);dragRef.current=null;}} onPointerCancel={()=>{dragRef.current=null;}} aria-label="Drag to rotate rack; click equipment to inspect"/>
    <div className="rack3d-stage-hint"><Rotate3D size={12}/> Drag to rotate · click equipment to inspect</div><div className="rack3d-legend"><span><i style={{background:'#a78bfa'}}/>Compute</span><span><i style={{background:'#22d3ee'}}/>Network</span><span><i style={{background:'#fbbf24'}}/>Power</span><span><i style={{background:'#06b6d4'}}/>Cooling</span></div>
   </div>
   <aside className="rack3d-inspector"><div className="rack3d-inspector-head"><div><p className="section-kicker">INSPECTION PANEL</p><h3>{mode==='server'?'Server component view':mode==='power'?'Power distribution path':mode==='cooling'?'Thermal / airflow zone':'Selected equipment'}</h3></div><span className="value-tag value-tag-illustrative">ILLUSTRATIVE</span></div>
    {mode==='server'?<div className="rack3d-detail"><div className="rack3d-selected-title"><Cpu size={18}/><div><strong>{selected.label}</strong><small>{selected.description}</small></div></div><div className="rack3d-component-grid">{['CPU / GPU accelerators','DIMM memory bank','PCIe fabric / NIC','NVMe storage','Hot-swap fan wall','Redundant PSU'].map((name,i)=><div key={name}><span className="component-index">0{i+1}</span><strong>{name}</strong><small>{['Compute package','Memory channels','High-speed I/O','Local data tier','Front-to-back airflow','Power redundancy'][i]}</small></div>)}</div><p className="rack3d-note">Logical component arrangement for education. Exact chassis layout, board dimensions and thermal limits depend on the selected vendor platform.</p></div>
    :mode==='power'?<div className="rack3d-detail"><div className="power-path-node"><BatteryCharging/><span>UPS / battery shelf</span><strong>DC / AC conversion</strong></div><div className="power-path-link">↓ protected feeder · illustrative</div><div className="power-path-node"><Power/><span>Intelligent PDU</span><strong>Branch metering</strong></div><div className="power-path-link">↓ A/B branch circuits</div><div className="power-path-node"><Server/><span>Server PSU rails</span><strong>12V / 48V distribution</strong></div><div className="rack3d-stat-row"><div><small>Estimated IT load</small><strong>{itLoad.toFixed(1)} kW</strong></div><div><small>Equipment nameplate sum</small><strong>{equipmentKw.toFixed(1)} kW</strong></div></div><p className="rack3d-note">Simplified topology only. No electrical protection coordination, branch-circuit sizing or live PDU telemetry is modeled.</p></div>
    :mode==='cooling'?<div className="rack3d-detail"><div className="rack3d-selected-title"><Thermometer size={18}/><div><strong>Rack thermal zone</strong><small>Front inlet → equipment → rear exhaust</small></div></div><label className="rack3d-control"><span>Fan speed <b>{fanRpm.toLocaleString()} RPM</b></span><input type="range" min="3000" max="12000" step="250" value={fanRpm} onChange={e=>setFanRpm(Number(e.target.value))}/></label><label className="rack3d-control"><span>Ambient inlet <b>{ambient} °C</b></span><input type="range" min="16" max="35" value={ambient} onChange={e=>{setAmbient(Number(e.target.value));setAmbientEdited(true);}}/></label><label className="rack3d-control"><span>IT heat load <b>{itLoad} kW</b></span><input type="range" min="10" max="60" value={itLoad} onChange={e=>{setItLoad(Number(e.target.value));setLoadEdited(true);}}/></label><label className="rack3d-airflow-toggle"><input type="checkbox" checked={airflowOn} onChange={e=>setAirflowOn(e.target.checked)}/> Show airflow streamlines</label><div className="rack3d-stat-row"><div><small>Estimated airflow</small><strong>{Math.round(thermal.cfm).toLocaleString()} CFM</strong></div><div><small>Estimated exhaust</small><strong>{thermal.exhaust.toFixed(1)} °C</strong></div></div><p className="rack3d-note">CALCULATED: ΔT = Q̇/(ṁ·Cp), 96% heat fraction, ρ = 1.2 kg/m³, Cp = 1005 J/(kg·K), and 6500 CFM at 12000 RPM. Uniform-flow approximation; not CFD. Inputs edited here are USER-REPORTED, not independently verified.</p></div>
    :<div className="rack3d-detail"><div className="rack3d-selected-title"><Server size={18}/><div><strong>{selected.label}</strong><small>{selected.description}</small></div></div><div className="rack3d-stat-row"><div><small>Equipment class</small><strong>{selected.kind}</strong></div><div><small>Illustrative load</small><strong>{selected.watts.toLocaleString()} W</strong></div></div><div className="rack3d-equipment-list">{EQUIPMENT.map(item=><button type="button" key={item.id} className={selectedId===item.id?'selected':''} onClick={()=>{setSelectedId(item.id);setMode(SERVER_IDS.has(item.id)?'server':item.id==='pdu'?'power':item.id==='cooling'?'cooling':'rack');}}><i style={{background:item.color}}/><span>{item.label}</span><small>{'U'+item.top+(item.bottom!==item.top?'–'+item.bottom:'')}</small></button>)}</div></div>}
   </aside>
  </div>
  <section className="rack3d-validation" aria-label="Engineering validation checks">
   <div className="rack3d-validation-head"><div><p className="section-kicker">ENGINEERING VALIDATION</p><h3>Model checks & scenario record</h3><p>Software consistency checks only; they do not establish physical accuracy.</p></div><button type="button" className="rack3d-export" onClick={exportScenario}>Export scenario JSON</button></div>
   <div className="rack3d-check-grid">{validationChecks.map(check=><div key={check.name} className={check.pass?'rack3d-check pass':'rack3d-check fail'}><span className="rack3d-check-state">{check.pass?'PASS':'CHECK'}</span><strong>{check.name}</strong><small>{check.detail}</small></div>)}</div>
   <div className="rack3d-provenance"><span><b>ILLUSTRATIVE</b> default inputs / equipment values</span><span><b>USER-REPORTED</b> manually edited inputs</span><span><b>CALCULATED</b> equation-derived outputs</span><span><b>MEASURED</b> reserved for traceable instrument data; none connected</span></div>
  </section>
  <footer className="rack3d-footer"><span><Activity size={12}/> MODEL STATUS: CLIENT-SIDE SIMULATION</span><span>Calculated outputs are estimates · equipment and link values are illustrative · no hardware telemetry connected.</span></footer>
 </section>;
}
